# 🍒+1 | Método de rotas, UI, catálogo e caches

Owner: Skill-Mãe em K:. Decisão do CHEFE em 30/10/2026. Reutilizar recursos existentes e não iniciar daemon, skill ou cache paralelo.


<!-- CENTRALDARK_BROWSER_NATIVE_COMMANDER_20261105 -->
<!-- #OBSERVACOES#
@owner: .agents/skills/centraldark-operational-method/references/UI-MULTIJANELA-ROTAS-CACHE-20261030.md
@code_ref: apps/modulos/mcp/src/tools/core/mcp-admin.js; scripts/remote-bridge/canonical/CentralDark-Casa-Agent.mjs
@last_updated: 2026-11-05
@implementado: politica de navegacao no owner, gatilhos, indice e registro de capability no catalogo de source
@pendente: readback de runtime atualizado e POST /tool nativo com efeito UIA + Browser readback
@next_cursor: CASA_COMMANDER_9101_AUTH_TOOL_READBACK_THEN_BROWSER_UIA_E2E
-->
## 🍒 Navegador híbrido: Browser lê → CentralDark Casa Commander age → Browser confere (05/11/2026)

**Preferência expressa do CHEFE para ações em navegador, daqui em diante.** Owner único: esta receita da Skill-Mãe. Gatilhos por intenção: "veja a aba", "olhe o navegador", "mande um goal", "envie no botão focado", "siga o roteiro", "clique", "pesquise na página", "verifique a resposta"; quando houver \`!CENTRALDARK\`, \`#ACORDAR\`, \`!CALIBRAR\` ou \`!EXECUTOR_CENTRALDARK\`, selecionar esta receita **somente se** a intenção envolver navegador. Não criar novo gatilho, skill, browser, bridge, motor ou banco.

**Fluxo canônico para aba autenticada já aberta:**
1. **LER:** conector Browser da sessão: \`list_tabs\` para descobrir a aba real; \`get_tab_context(tabId)\` para ler texto, controles e estado inicial. Identificador de aba e foco são efêmeros; ler novamente depois de troca de aba ou render relevante. O conector Browser é apenas leitor neste fluxo; **ler a aba não permite clicar**.
2. **AGIR COM O OWNER NATIVO:** preferir MCP CentralDark → rota privada Tailscale/SSH já autorizada → **CentralDark Casa Commander** existente (\`127.0.0.1:9101\`, \`GET /health\`, \`POST /tool\` com Bearer da bridge, sem expor segredo). Owner técnico: \`scripts/remote-bridge/canonical/CentralDark-Casa-Agent.mjs\`, launcher e configuração existentes. O serviço usa o motor DesktopCommanderMCP **local stdio** sob a marca CentralDark; **não** exige \`mcp.desktopcommander.app\` nem o plugin remoto de terceiro. Antes de agir, comprovar \`engine_connected\`, execução real da ferramenta e autorização para escrita quando necessária (\`CENTRALDARK_CASA_WRITE_ENABLED\`). \`health=200\` ou \`engine_connected=true\` isoladamente NÃO prova um \`POST /tool\` bem-sucedido.
3. **UI NATIVA SEM DUPLICAR:** pelo executor autorizado que o Commander realmente expuser, localizar janela do navegador por processo, título e handle **atuais**; relacionar com aba confirmada. Inspecionar \`AutomationElement\` (ControlType/Name/Enabled/Focus); priorizar \`ValuePattern\` para campo (inclusive \`ComboBox\` editável) e \`InvokePattern\` para botão. Valor pode atualizar de forma assíncrona: confirmar leitura posterior antes de acionar envio; se já houver rascunho, proteger; enviar no máximo uma vez após readback. Só usar coordenadas baseadas em geometria atual quando os controles nativos não existirem e houver prova visual.
4. **CONFERIR:** \`Browser.get_tab_context\` na mesma aba, localizar a mensagem enviada e a resposta; se a página estiver processando, observar até conclusão somente durante a interação atual, sem afirmar trabalho em background. Registrar \`tab_id\` efêmero, alvo, ferramenta, instante, resultado e fontes. Não confundir \`SEND_INVOKED\` com resposta completa, nem resposta do agente com execução de seus comandos externos.
5. **CONTRAPROVA:** se Browser não listar aba ou Commander não expuser escrita/UIA, marcar a dimensão como \`UNKNOWN/UNAVAILABLE\` e usar apenas **outra rota nativa já autorizada e comprovada**, nunca simular clique, inventar credenciais ou ativar o Remote Desktop Commander automaticamente. O conector remoto de terceiro é **legado, não requisito e não preferência**. Quando o CHEFE disser "sem Desktop Commander", não roteá-lo para esse provedor.

**Observação histórica separada da preferência futura:** em 05/11/2026, na aba Hostinger, \`Browser.list_tabs\` + \`get_tab_context\` localizaram a conversa; um executor Windows via Remote Desktop Commander **de terceiro**, PowerShell/UI Automation, preencheu \`ComboBox\` "Enviar mensagem para IA" por \`ValuePattern\` e invocou o botão \`Enviar\` por \`InvokePattern\`; Browser leu a bolha e resposta com fontes. \`BROWSER_READ=PASS\`, \`UIA_SEND_VIA_RDC=PASS\`, \`BROWSER_REPLY_READBACK=PASS\` **somente nessa sessão**. **\`CASA_COMMANDER_NATIVE_UIA_SEND=UNKNOWN\`** até repetir a mesma operação em ambiente seguro pela rota nativa. Não declarar troca de executor consumada a partir da alteração documental.

**Receipt mínimo:** \`INTENT_ID | TRIGGER/INTENCAO | TAB_ORIGIN | BROWSER_READ | COMMANDER_ROUTE | AUTH_SCOPE | TOOL_EFFECT | BROWSER_READBACK | PROOF_REF | NEXT_CURSOR\`. Nunca registrar cookies, tokens, mensagens privadas completas ou credenciais. \`NEXT_CURSOR=CASA_COMMANDER_9101_AUTH_TOOL_READBACK_THEN_BROWSER_UIA_E2E\`.
<!-- /CENTRALDARK_BROWSER_NATIVE_COMMANDER_20261105 -->


1. INTENÇÃO -> OWNER/SESSION -> NEXT_CURSOR -> FINGERPRINT/TTL -> CACHE_HIT_VALIDO ou BUSCA_EFICAZ -> AÇÃO AUTORIZADA -> READBACK/CONTRAPROVA -> RECEIPT/CATÁLOGO. Retomar conversas anteriores via session-intelligence-harvester, memory-linker, knowledge-compiler; histórico pode estar obsoleto.
2. Escolher menor caminho conforme disponibilidade e confiabilidade: catálogo e receita com hash/validade, log primário, MCP CentralDark, UIA, Screenpipe 3030, Git/arquivo e pesquisa externa. Não consultar todas por reflexo. Registrar latência e economia somente se realmente medidas.
3. UIA: uma descoberta em lote com AutomationElement.RootElement.Children. Selecionar janela por Current.Name e PID, controle por ControlType/Name/IsEnabled/IsOffscreen. Classic: janela ChatGPT Classic/editor Converse com o ChatGPT. Codex: janela ChatGPT/editor Trabalhe com o Codex. Cockpit/Edge e openKylin permanecem em suas janelas; monitor secundário pode gerar coordenada negativa. Usar InvokePattern, ValuePattern, SelectionItemPattern, ExpandCollapsePattern conforme suportado; confirmar efeito, sem clique por coordenada fixa, sem apagar draft ou reenviar ordem incerta.
4. Screenpipe existente em 127.0.0.1:3030 é sensor visual, não motor de cliques. Prova local 30/10: GET /health HTTP 200 porém JSON degraded/status_code 503; buscas GET /search?limit=1 e /events?limit=1 HTTP 403. Autorização do CHEFE para pesquisar não fornece credenciais ao sensor. Usar rota alternativa autorizada sem contornar controles.
5. Registro por uso nos owners existentes: intent_id, session_id, owner, capability, route, alternativa, fingerprint, version/SHA, observed_at, expires_at, auth_state, latency medida ou UNKNOWN, cache_state HIT_VALID/MISS/STALE/UNKNOWN, effect, proof_ref, counterproof_ref, next_cursor. Não persistir tokens, cookies, credenciais, dados pessoais brutos ou histórico privado sem necessidade.
6. Cache operacional entre chats = índices/receitas/contexto sanitizado/recibos. Prompt/Self-Cache P15 = otimização real do provedor/runtime quando medida. KV Cache P16 = tensores internos do modelo compatível, não um arquivo persistente entre chats. Sem telemetria: UNKNOWN, não PASS.
7. Melhoria antecipada 🍒+1 apenas quando comprovada por FILE -> LOADER -> CONSUMER -> TRIGGER -> EXECUTION -> EVIDENCE -> COUNTERPROOF. Catálogo escrito isoladamente não prova que o agente o leu. Sem diferença comprovada, NOOP.


<!-- CENTRALDARK_MCCC_TRANSICAO_FERRAMENTAS_20261213 -->
### Transições de janela e editor — 13/12/2026

Aplicar [cristal !MCCC/!EVOLVE](AUTO-MELHORIA-COM-PROVA.md#cristal-transição-entre-ferramentas-e-antecipação) (F01–F10/F17; C01–C10). PID não basta: revalidar HWND, conta/workspace, controle e foco; lista vazia não prova inexistência. Restaurar só janela alvo, preservar guias/rascunhos alheios; escolher patterns suportados e manter Halo+Cua no controle antes da ação visual conforme owner. UIA de leitura não é input. Documento virtualizado: não substituir texto integral sem prova de começo/fim e readback completo. Colagem inválida: undo próprio e verificar bytes/linhas. Picker: validar foco dentro do diálogo, não escrever na barra do navegador. Save desativado e screenshot não provam conteúdo persistido. Reabrir a mesma entrada, comparar revisão/manifesto; divergência não é automaticamente cache. Encerrar apenas recursos próprios e preservar clipboard/ponteiro/drafts. A rodada de #2280 usou UIA/teclado sem ciclo Halo+Cua integral; essa lacuna não é PASS visual do método.
<!-- /CENTRALDARK_MCCC_TRANSICAO_FERRAMENTAS_20261213 -->

## CDP / DevTools MCP: seletor da rota operacional ja instalada

Prova local 30/10/2026: Codex e Claude Code executam chrome-devtools-mcp v1.12.0. Codex ja possui mcp_servers.chrome-devtools na configuracao existente. No pacote instalado, click usa uid vindo do snapshot/AX com getElementByUid + asLocator().click; click_at usa pptrPage.mouse.click(x,y). Chrome dessa instancia usa remote-debugging-pipe e perfil dedicado .cache/chrome-devtools-mcp/chrome-profile, observada janela about:blank. Isso nao comprova acesso ao Edge logado, ao Classic ou ao Cockpit em outra sessao.

Roteiro: identificar intencao e owner -> escolher browser MCP se list_pages trouxer pagina correta; select_page -> take_snapshot -> elemento uid atual -> click/fill com autorizacao -> wait_for se necessario -> take_snapshot -> log/efeito/receipt. Se nao houver pagina acessivel, fallback a extensao do navegador ja conectada ou UIAutomation do app realmente aberto, sem criar perfil, duplicar MCP ou transportar cookies. UID e localizador ficam obsoletos apos renderizacao: renovar somente apos mudanca.

Mouse fisico: CDP injeta ponteiro virtual do navegador, e UIA InvokePattern pode clicar sem mexer no cursor do SO. Quando CHEFE exigir ponteiro visivel no desktop, usar SetCursorPos/SendInput ou ferramenta nativa existente sobre BoundingRectangle observado, verificar GetCursorPos e readback; nao confundir com cursores sobrepostos em screencast. Sem trace da chamada, origem exata do cursor observado = UNKNOWN.

Teste de aceitacao que falta: no Chrome ja exposto ao MCP, list_pages -> take_snapshot -> click(uid) de aba inofensiva -> novo snapshot mostrando estado. Somente depois marcar CDP_CLICK_LIVE=PASS. Nao confundir ferramenta instalada com clique executado. Catalogo: OWNER/SESSION/ROUTE/UID/CONTROL/ACTION/READBACK/EFFECT/PROOF/COUNTERPROOF/NEXT_CURSOR. Screenpipe 3030 apenas observacao opcional e autenticada. Reutilizar receitas existentes e indexador da Skill-Mae, nao criar outro motor.

## 🍒+1 Chrome sob automacao: prova da cadeia DevTools

Observacao do CHEFE: a janela Chrome exibe o aviso "Chrome está sendo controlado por um software de teste automatizado". Contraprova de processo na Casa, 2026-10-30: chrome.exe PID 50048, ParentProcessId 37836 (node.exe chrome-devtools-mcp), com --remote-debugging-pipe e --user-data-dir=C:\Users\Administrador\.cache\chrome-devtools-mcp\chrome-profile. Isso comprova instancia Chromium automatizada pelo MCP ja existente; nao comprova que algum clique especifico foi feito nem que o Chrome isolado compartilha tabs/cookies do Edge.

Genealogia consultada pelo Git da Casa (ServerVpss/CentralDark): f9fa11f588 (Browser session e permissao vinculada a origem, 16/10), f58ee82b4b (DOM Vivo no Cockpit sem segundo coletor, 17/10), 706c993982 (DOM readback limitado a aba Sala de Controle, 19/10), c3e5fcfbd9 (HermesEmbedded/ExternalBrowser com compositor e readback, 28/10). Reutilizar esses owners, nao duplicar bridges.

Melhoria antecipada de selecao: para pagina listada pela instancia MCP, fazer list_pages -> take_snapshot -> click(uid) -> take_snapshot -> validar efeito. Para DOM Vivo na aba autenticada do Cockpit usar sua propria inspecao/Browser da sessao. Para apps Windows e abas fora do perfil CDP usar UI Automation nativa. O banner e a linha de processo sao SINAIS de automacao, nao prova do ponteiro fisico Windows: CDP controla mouse virtual no browser; GetCursorPos so muda com input Windows real. Evitar reiniciar navegador ou instalar outro driver. Teste click(uid) ao vivo segue UNKNOWN ate snapshot antes/depois e recibo.
### Receipt 30-10: Chrome original, clique UIA, restauracao de abas

- OWNER: OpenAI Codex Desktop PID 20808 -> codex.exe PID 4036 -> chrome-devtools-mcp Node PID 37836 -> Chrome PID 50048, perfil dedicado e remote-debugging-pipe. Aba inicial about:blank.
- MOTIVO: BrowserManager.js do chrome-devtools-mcp v1.12.0 em #initBrowser chama launch() quando nao ha browserUrl/wsEndpoint/autoConnect; e o mecanismo de lancamento automatico. A chamada concreta que disparou a abertura e UNKNOWN sem log.
- TESTE REAL AUTORIZADO: Chrome original PID 50048, UIA Button "Nova guia", InvokePattern -> leitura de 1 para 2 TabItems; UIA Button "Fechar" SOMENTE na nova aba -> leitura volta a 1 TabItem about:blank. Sem segundo navegador nem alteracao externa. UIA_CLICK_PASS e RESTORE_PASS.
- FRONTEIRA: este clique foi Windows UI Automation, nao click(uid) do CDP. CODEX_CDP_CLICK_UID=UNKNOWN porque Codex owner estava executando outra tarefa e seu remote-debugging-pipe nao esta exposto a esta sessao. Nao interferir no processo, iniciar outro Chrome ou declarar falso PASS.
- NEXT_CURSOR: quando o proprio Codex estiver livre, reutilizar a ferramenta chrome-devtools-mcp da mesma sessao: list_pages -> take_snapshot -> click(uid) em elemento descartavel -> take_snapshot e readback. Sem nova instancia e sem invadir navegador pessoal.

## Cloudroom Windows: delegacao real (2026-11-01)

**Gatilho:** CHEFE pede enviar Goal/DELTA ao Hermes na conversa Cloudroom existente. Usar **a mesma conversa e a mesma missão**; não iniciar outra sessão nem mudar de agente. O método complementa as rotas UIA/computer_use da Skill-Mãe, não adiciona ferramentas.

**Receita operacional mínima (observada na Casa):**

1. Identificar o processo/janela **Cloudroom** por `Get-Process` + `MainWindowHandle` e conferir o título e a conversa visível. Na sessão observada, PID 29440 e título “Analisar identidade de agentes autôn...”; **PID e título são evidência histórica, nunca alvos fixos**.
2. Descobrir monitores por `[System.Windows.Forms.Screen]::AllScreens`; nessa sessão, `DISPLAY2` era vertical à esquerda, com **X negativo**. Ancorar cada clique ao retângulo da janela atual (`GetWindowRect`), não a posições estáticas.
3. Tentar UIAutomation sobre a janela certa (`AutomationElement.FromHandle`, `ControlType.Edit/Document`, `ValuePattern`). **Prova real:** raiz Window encontrada, porém 0 editores/documentos; logo o fallback foi necessário e não deve ser confundido com UIA edit.
4. Fallback nativo: capturar somente a área necessária da janela via `System.Drawing.Graphics.CopyFromScreen`, verificar **Ask Cloudroom**, ausência de rascunho e conversa/Goal certos. Antes do clique, usar `WindowFromPoint` + `GetAncestor(GA_ROOT)` e comparar com `MainWindowHandle`; cancelar se não coincidir. Focar a janela, clicar no editor real, colar a mensagem autorizada (`Set-Clipboard` + `Ctrl+V` pela entrada do Windows). Melhorar a próxima execução preservando/restaurando o clipboard quando tecnicamente possível; **a restauração não foi comprovada na sessão original**, não declarar PASS retroativo.
5. **Conferir captura antes de enviar:** texto completo correto e botão de envio habilitado. Clicar **uma única vez** no controle de envio observado; não usar `Enter` às cegas se pode adicionar quebra de linha. Não enviar por nova sessão/Goal, nem reenviar se efeito incerto.
6. **Readback após o clique:** captura da conversa mostrou a mensagem em bolha, editor voltou a **Ask Cloudroom** e apareceu **Working...**. Apagar a captura temporária após leitura, sem guardá-la como acervo. `SEND_CLICKED` + `BUBBLE_PRESENT` + `COMPOSER_CLEARED` = `MESSAGE_SENT_PASS`; `HERMES_COMPLETED=UNKNOWN` até receipt/log do executor.

**Caso comprovado:** Goal `PREPARE_INDEPENDENT_RECOVERY_BACKUP_AND_OFFLINE_MIGRATION_PLAN`, enviado à conversa em andamento com `!CENTRALDARK`; intenção de preparar plano de backup e migração offline do SSD Kingston rawDisk, **sem reparticionar nem formatar**. Provas visuais de antes/preenchido/depois no mesmo ciclo; captura temporária removida. Não houve execução remota de partições neste método. Envio comprovado, *não* conclusão da missão pelo Hermes.

**Melhorias reutilizáveis:** seleção de janela por PID+handle e hit-test de processo antes de clique; fallback de geometria/captura só quando UIA não expõe o editor; check de rascunho existente, redigitação proibida quando envio incerto, higiene de clipboard e imagens temporárias. Preferir API/ACP já autorizada se surgir rota real com prova mais barata; não criar broker paralelo. Registrar `OWNER|SESSION|GOAL|WINDOW_HANDLE_FRESH|UIA_OR_FALLBACK|INPUT_VERIFIED|SEND_ONCE|READBACK|NEXT_CURSOR`. Prova não autoriza acesso sem autenticação.

**Status:** `CLOUDROOM_MESSAGE_SEND=PASS`; `HERMES_GOAL_EXECUTION=UNKNOWN`; `PROMPT_SELF_CACHE_P15=APLICÁVEL` (receita reusável, sem medição de economia/HIT); `KV_CACHE_P16=UNKNOWN`; `NEXT_CURSOR=CLOUDROOM_REUSE_LIVE_GOAL_DELTA`.

## ChatGPT Windows: foco comprovado (2026-11-01)

**Intenção/owner:** CHEFE pediu que SOL localizasse e focasse a conversa atual no aplicativo ChatGPT Windows, aplicando a Skill Mãe **junto** do Kimetsu. Categoria `SPIKE` (comprovar possibilidade), respirações `Concentração` (alvo), `Trovão` (clique mínimo) e `Lua` (contraprova). Não iniciar uma sessão nova.

**Rota observada:** Casa SEGREDO → Remote Desktop Commander autorizado → `Get-Process` filtrando `MainWindowHandle != 0` confirmou ChatGPT Windows, processo histórico PID `22584`, janela `ChatGPT`, handle `67724`. Havia Cloudroom aberto ao mesmo tempo, processo histórico PID `29440`; separar explicitamente os destinos. `System.Windows.Forms.Screen.AllScreens` mostrou quatro monitores; o ChatGPT estava no monitor vertical à direita, `DISPLAY1` (X positivo). `GetWindowRect` retornou limites históricos `Left=1920, Top=-831, Right=3000, Bottom=1041`. **Redescobrir tudo se janela, sessão ou disposição de monitores mudar; não fixar PIDs/retângulos.**

**Observação prévia:** UIAutomation de toda a árvore da janela inicialmente mostrava apenas `Button Minimizar/Restaurar/Fechar`, nenhum editor. Tentativas `SetForegroundWindow` e `WScript.Shell.AppActivate` não mudaram o foreground em leitura posterior. Captura **local e temporária** da região de tela via `System.Drawing.Graphics.CopyFromScreen` mostrou a própria conversa do ChatGPT, com o campo `Pergunte ao ChatGPT` no rodapé. Isso distinguiu a conversa corrente de Classic, Codex ou outra janela; não pressupor que captura de tela implique acesso ao runtime de chat.

**Foco com prova:** selecionar o ponto central inferior da **janela atual**, dentro do editor visualmente identificado, após conferir `WindowFromPoint` + `GetAncestor(GA_ROOT)` == `MainWindowHandle` do ChatGPT. `SetCursorPos` e clique nativo do Windows sob autorização: o foreground passou a ser o handle da janela ChatGPT. Depois, `[System.Windows.Automation.AutomationElement]::FocusedElement` retornou `Name=Pergunte ao ChatGPT`, `ControlType.Edit`, `ProcessId=22584`, `IsEnabled=True`, `BoundingRectangle=2157;977;541;36`. **Resultado: `CHATGPT_COMPOSER_FOCUS=PASS`, apenas nesta sessão.**

**Limite/continuidade:** nenhum texto foi colado ou enviado à própria conversa durante a medição, nem foi provado que o Hermes consegue entregar resposta automaticamente ao mesmo chat ou acionar SOL em nova rodada. `HERMES_TO_SOL_AUTOMATIC_DELIVERY=UNKNOWN`; não declarar autonomia contínua nem usar envio de teste para forçar esse estado. Aplicar Kimetsu em toda nova utilização da Skill Mãe, preservar foco/rascunho quando houver, readback antes/depois, e não duplicar mensagem sob incerteza. `PROMPT_SELF_CACHE_P15=APLICÁVEL` (reuso sem telemetria); `KV_CACHE_P16=UNKNOWN`; `NEXT_CURSOR=TEST_HERMES_TO_SAME_CHAT_DELIVERY`.

## Loop SOL Hermes bidirecional: uma rodada comprovada (2026-11-01)

**Contexto:** CHEFE autorizou validar a troca entre o Cloudroom (Hermes executor) e o ChatGPT Windows (SOL) na **mesma conversa**, sem segunda arquitetura. Skill Mãe + Kimetsu Remix + 17 Respirações carregadas conforme o estado. `SPIKE` / `Concentração` → `Trovão` → `Lua`. Reaproveitar as receitas de Cloudroom e ChatGPT deste mesmo arquivo; não salvar nomes de janela, handles, PIDs ou coordenadas como constantes.

**Rodada observada com readback nas duas telas:**
1. SOL enviou no Cloudroom já aberto uma mensagem de Goal `HANDSHAKE_HERMES_TO_SOL_SAME_CHAT` com protocolo seguro e marcador `H2S-20261101-01`. Captura exibiu a mensagem publicada, composer vazio e Hermes `Working...`.
2. Hermes carregou Kimetsu e ferramentas existentes, usou o app nativo ChatGPT Windows, focou a mesma conversa e o editor `Pergunte ao ChatGPT`. O readback independente Windows encontrou `FocusedElement.Name=Pergunte ao ChatGPT`, `ControlType.Edit`, `ProcessId` igual ao PID da janela ChatGPT.
3. Na própria conversa ChatGPT intitulada historicamente `Verifica erro Cloudroom`, apareceu a mensagem `HANDSHAKE_HERMES_SOL=H2S-20261101-01`, informando o NEXT_CURSOR `IDENTIFY_INDEPENDENT_RECOVERY_TARGET_AND_OFFLINE_RESTORE_TEST`. O ChatGPT respondeu ao marcador e iniciou a preparação da delegação de volta.
4. Cloudroom exibiu a resposta do Hermes reconhecendo `TARGET_CHATGPT_SAME_CHAT=confirmado`, `MESSAGE_SENT_ONCE=sim`, `HASH_CHAIN_PASS` e receipt de referência `f83f17328827a279639556d8774c386f60e8940d7a00744ef80497bfd6931cc8`; o próprio Hermes inicialmente marcou retorno SOL `UNKNOWN`, como correto antes do ACK.
5. A mesma conversa ChatGPT produziu o próximo Goal de leitura `IDENTIFY_INDEPENDENT_RECOVERY_TARGET_AND_OFFLINE_RESTORE_TEST`, devolveu ao **mesmo Cloudroom**, e o readback de Cloudroom mostrou a mensagem em balão, composer vazio, `Working...` e comandos PowerShell de inventário iniciados. **Não afirmar** conclusão do inventário, cópia de backup ou migração somente porque a mensagem chegou.

**Contrato reutilizável:** `INTENT/GOAL_ID → CONFIRMAR_DESTINO/SESSION → KIMETSU → ENVIAR UMA VEZ → READBACK NO DESTINO → ACK/RECEIPT → SOMENTE ENTÃO PRÓXIMO DELTA`. Registrar `source_chat|target_app|goal_id|nonce|owner|writer|sha|send_count|readback|receipt|next_cursor`. Se não houver ACK, não repetir cegamente; não criar nova janela/Goal. Cada mensagem recebida deve ser tratada como **delta da missão existente**, não uma autorização ilimitada. Não mandar comandos de disco sem o gate próprio do CHEFE; manter escritor único e travas da missão original.

**Limite da prova:** `HERMES_TO_SOL_MESSAGE_PASS`, `SOL_TO_HERMES_RETURN_PASS`, `ONE_ROUNDTRIP_PASS`. Um ciclo de UI com mensagens reais **não comprova** daemon persistente, monitoramento entre sessões, execução contínua sem novos turnos ou sucesso de próximos Goals. `MULTI_ROUND_AUTONOMY=UNKNOWN`; `SSD_BACKUP_DONE=NO`; `SSD_PARTITION_CHANGED=NO`. `PROMPT_SELF_CACHE_P15=APLICÁVEL` (receita sem prova de HIT); `KV_CACHE_P16=UNKNOWN`; `NEXT_CURSOR=VALIDATE_NEXT_ROUNDTRIP_AFTER_HERMES_RECEIPT`.

<!-- CENTRALDARK_SOL_DOT_HANDOFF_VERIFIED_20261201 -->
### Variante comprovada SOL ↔ Dot — absorção na mesma receita (2026-12-01)

**Escopo:** handoff de diagnóstico técnico autorizado, em conversas já abertas. Reutiliza o contrato acima, a Skill Mãe e o resolvedor de monitores existente; não cria agente, watcher, scheduler, driver, segunda Skill ou canal paralelo. Identificadores efêmeros e conteúdo privado ficam somente no recibo da sessão, não no Git.

**Receita reaproveitável e evidência por etapa:**

| Etapa | Efeito e contraprova observados | Estado |
|---|---|---|
| Resolver destino | `Identify-CentralDarkMonitors.ps1 -ListWindows` retornou o mapa real; UIA confirmou a conversa e o editor no monitor solicitado, por PID/HWND atuais. | PASS |
| Confirmar origem | UIA encontrou na conversa de origem a mensagem de intenção vigente; editor e destino eram distintos. | PASS |
| Proteger o editor | Consulta read-only distinguiu placeholder de texto real pelo nome, padrão de valor/texto, estado do botão e unicidade do editor. A falsa classificação como rascunho interrompeu a primeira tentativa H2 sem envio; nova leitura confirmou placeholder e botão desabilitado. Rascunho real ou alvo ambíguo continua bloqueado. | PASS para a correção observada |
| Preencher mensagem autorizada | `DRAFT_READBACK=PASS` confirmou igualdade do valor antes da ação de envio. | PASS |
| Entrega única | H1 e H2 tiveram uma invocação de envio cada. Releitura independente encontrou H1 na conversa e, em H2, `H2_TEXT_COUNT=1; EDITOR_EMPTY=True; SEND_ENABLED=False`. Não repetir em caso de efeito incerto. | PASS por rodada |
| Correlacionar retorno | O recibo H1 com o mesmo mission_id chegou à conversa SOL; SOL reconheceu e preservou o fio na H2. O conteúdo técnico do recibo remoto foi relatado pelo Dot, não medido independentemente pela SOL. | PASS para recebimento |
| Continuar o delta | H2 referenciou H1 sem reiniciar a missão; leitura posterior provou entrega. | PASS para entrega H2; retorno H2 não comprovado neste checkpoint |

**Consolidação por ganho útil:** sempre que uma etapa receber verde com efeito e contraprova verificáveis, procurar primeiro a receita existente por OWNER + CAPABILITY + SCOPE + fingerprint. Se houver equivalente, absorver somente o delta comprovado na mesma receita, preservar o histórico e ligar o recibo pertinente. Se não houver equivalente, registrar a nova capacidade na biblioteca do mesmo owner, sem duplicar método ou script. Separar observação direta, relato de outro executor e hipótese; não transformar verde local em aprovação global. Reusar a prova enquanto suas premissas permanecerem válidas. Falha material invalida apenas o trecho dependente.

<!-- CENTRALDARK_SOL_DOT_PENDING_TO_REPRODUCIBLE_RECIPE_20261201 -->
**Receita reproduzível — pendência → execução → prova → aprendizado (ordem do CHEFE, 01/12/2026):** complemento da consolidação por ganho útil acima, limitado ao escopo autorizado do handoff SOL ↔ Dot. Uma pendência nova não termina como mero item de HUD: identificar a menor ação que pode resolvê-la e o critério de aprovação; executar ou delegar uma vez pelo owner e mecanismo existentes quando as pré-condições estiverem satisfeitas. Se já estiver em execução, reaproveitar seu recibo, sem redisparar. Se estiver bloqueada, registrar causa, pré-condição faltante e evento material que permite retomada; não inventar trabalho, ampliar permissões ou criar monitoramento paralelo.

1. **Entrada e deduplicação:** `MISSION_ID | PENDING_ID | OWNER | SCOPE | PARENT_RECEIPT | BASELINE | NEXT_CURSOR`. Buscar receita, teste e tarefa equivalentes; preservar os verdes cujas premissas não mudaram.
2. **Execução delimitada:** definir ferramenta/versão ou comando, entradas autorizadas (sintéticas quando aplicável), pré-condições, efeito esperado, limites e fallback. Um writer por escopo; usar o caminho mais rápido já comprovado. Delegar apenas o delta novo acionável, uma vez, e conferir a entrega antes de informar.
3. **Prova e contraprova:** registrar saída/exit code ou efeito observado, caso positivo e negativo pertinente, ausência de duplicidade, e tempo antes/depois quando houver alegação de ganho. Separar relato de executor de observação independente. Falha/incerteza mantém o estado correspondente; não promover por entrega, documentação ou repetição.
4. **Cristalização:** ao aprovar, incorporar na receita similar existente os passos exatos reproduzíveis, pré-condições, entradas, resultado esperado, critérios PASS/FAIL/UNKNOWN, fallback, teste de regressão e referência ao recibo. Se houver script compatível, reutilizar seu owner; documentar adaptação não testada como pendente. Versionar, reler e ligar ao HUD vigente.
5. **Reuso e parada:** na próxima tarefa, carregar a receita publicada e reproduzir apenas o necessário. Nova evidência material permite continuar no turno disponível; sem ação executável, autorização ou pré-condição, manter `BLOCKED_WITH_CURSOR`. Encerrar o delta somente pelo efeito comprovado ou pelo bloqueio explicitado; não criar ciclos indefinidos, disparos de chat ou agendamentos para contornar limites do runtime.

**Formato mínimo do recibo reproduzível:** `PENDING_ID | OWNER/RECIPE | INPUT/PRECONDITIONS | COMMAND/TOOL_VERSION | EXPECTED | ACTUAL | COUNTERPROOF | STATUS | RECEIPT_REF | NEXT_CURSOR`. Exemplo existente: o benchmark UIA abaixo define duas rotas, alternância, entradas equivalentes, medida de latência, estado esperado dos controles e limites da prova. H4 mantém o identificador e a tarefa `H4_ROTA_NATIVA` já delegada; aguardar seu recibo antes de nova ação sobre o mesmo escopo. A inclusão deste procedimento é prova de documentação publicada, não de consumo pelo Dot, autonomia contínua, nem aprovação de H4.
<!-- /CENTRALDARK_SOL_DOT_PENDING_TO_REPRODUCIBLE_RECIPE_20261201 -->

**Reuso do script:** o transporte já existente [Hermes-Oracle-Return.ps1](../scripts/Hermes-Oracle-Return.ps1) implementa preservação de rascunho, confirmação de valor, envio único e readback. A adaptação para o Dot não foi executada nem testada; não declarar que esse script realizou H1/H2. Usar rotas autorizadas e os controles da superfície; não contornar aprovação, isolamento, limites de sessão ou acesso a dados. Envio visual com Halo não foi testado nesta rodada.

**Recibo de evidência:** `MISSION=SOL_DOT_HANDOFF_20261201 | H1_RECEIVED=PASS | H1_SEND_READBACK=PASS | H2_SEND_READBACK=PASS | H2_SEND_COUNT=1 | H2_RETURN=UNKNOWN | HALO_VISUAL=UNKNOWN | UNATTENDED_AUTONOMY=UNKNOWN | SCRIPT_DOT_ADAPTER=UNTESTED | SKILL_CONSUMPTION_DOT=UNKNOWN`. O próximo passo é a conferência do retorno H2 e a avaliação do adaptador existente dentro dos limites autorizados. Um novo turno não prova observação contínua nem despertar autônomo.
<!-- CENTRALDARK_SOL_DOT_UIA_FASTPATH_20261201 -->
**Kaizen medido — descoberta direcionada UIA, 01/12/2026:** no mesmo chat já identificado, o baseline enumerava todos os descendentes da janela e do grupo com `TrueCondition`, filtrando depois no PowerShell. O delta usa `FindAll(Descendants, PropertyCondition(ControlTypeProperty, Group))` para resolver o grupo único do destino e, dentro desse grupo, filtros nativos `AndCondition(ControlTypeProperty, NameProperty)` para localizar somente o editor `Edit/Mensagem` e o botão `Button/Enviar`. Verificar visibilidade, unicidade, identidade do destino, PID e estado do editor/botão; não persistir handles, coordenadas ou títulos como constantes universais. Rótulos são os da sessão atual; atualizar apenas o fingerprint afetado quando houver mudança material.

- Baseline: 2169,0 ms e 1937,6 ms; média 2053,3 ms.
- Filtro direcionado: 676,1 ms e 604,3 ms; média 640,2 ms.
- Resultado: 3,21x mais rápido (68,8% de redução) **somente na descoberta de controles**, 2 ensaios por rota, alternância FULL/FILTERED/FILTERED/FULL. Todos devolveram o mesmo grupo, PID, retângulos do editor/botão e estado vazio/desabilitado. Processo de diagnóstico remoto terminou com exit 0 e `READ_ONLY_NO_SEND`. Sem temporários, alteração de rascunho ou reenvio.
- Reutilizar a busca direcionada como primeira opção de descoberta na mesma sessão autorizada; não repetir inventário completo de monitores, leitura de toda a árvore, screenshots ou consultas de localização em cada microetapa quando a identidade já está válida. Agrupar as leituras pertinentes numa chamada quando possível. Se houver ambiguidade, mudança de destino, sessão, estado ou autorização, renovar somente a verificação necessária.
- Preservar os controles obrigatórios: rascunho real não pode ser sobrescrito, efeito incerto não permite retry cego, identidade/rodada/deduplicação e confirmação do efeito continuam exigidas para envio autorizado. A medida não inclui digitação, envio, latência de rede, resposta de agente ou prova de autonomia. Nenhum script de transporte foi modificado; integração de código e medição end-to-end seguem PENDENTES.

**Checkpoint posterior ao recibo anterior:** H2 e H3 recebidos na conversa SOL; H3 relatou ensaio sintético 8/8, sem contraprova independente daquele runtime. H4 foi entregue com um único envio e readback. O novo ensaio de latência foi somente leitura; não reabriu nem duplicou H4. NEXT_CURSOR: reaproveitar o filtro nas próximas operações autorizadas e medir o tempo total quando houver um delta real, sem gerar mensagens apenas para benchmark.
- **Contraprova Dot no Chrome (somente leitura, mesma aba identificada, 01/12/2026):** 20 pares alternados, com dois pares de aquecimento excluídos. Árvore de acessibilidade integral: p50 383,7 ms e p95 442,4 ms. Consulta DOM direcionada e agrupada: p50 26,0 ms e p95 35,7 ms (redução de 93,2% no p50). Os 20 pares concordaram em identidade, unicidade do editor, ausência de rascunho e estado dos controles, sem erros e sem escrita. Na rota Chrome autorizada, preferir a leitura direcionada enquanto o destino e os controles corresponderem; recorrer à árvore integral se houver divergência. Este ensaio não mediu editor ocupado, botão Enviar habilitado, envio, readback de envio, Halo, autonomia nem carregamento automático da Skill.

- **Recibo de consumo entre tarefas — `SOL_DOT_HANDOFF_20261201 / KAIZEN_CONSUMO_CP1`:** o Dot relatou comparação direta entre o texto lido pelo mecanismo nativo da Skill `centraldark-unified-surface-parity` e o pacote publicado `0.1.7`, revisão `pluginrel_6b0e4155d5148191af64b67a55f24d75`: conteúdo idêntico, 16.300 bytes UTF-8 em cada leitura, SHA-256 calculado `3c7d94967fec9fa0baa75e077569da327a4a1fc7fb03b7b1a553a21e2f0bb6c5`. O leitor nativo expôs o identificador do recurso e o texto, não versão, hash ou caminho físico próprios; versão e revisão vieram do catálogo de publicação. O Dot resolveu a referência pelo link da própria Skill e leu o blob `2367d637815031944217adf631a6a4dc764501cc` na `main` naquele ponto da missão. A SOL confirmou esse blob no GitHub, mas não encontrou a Skill no catálogo daquela sessão; portanto, não confirmou independentemente a igualdade, o hash ou a revisão carregada. Este recibo não amplia a prova do ensaio anterior. **H4 e autonomia continuam pendentes:** retomar H4 apenas com rota independente autorizada comprovada; não iniciar ciclo automático.

<!-- CENTRALDARK_SOL_DOT_H4_NATIVE_RECEIPT_20261201 -->
**H4_ROTA_NATIVA — recibo terminal do Dot (01/12/2026):** segundo o executor, a delegação nativa para uma tarefa separada, com contexto novo e sem cópia do histórico da SOL/Dot, foi aceita e concluída. A plataforma identificou a tarefa como Dot, não como produto Work/Codex distinto. O executor consultou diretamente a main: BOOT `8552647e`, LEIA `80592967`, Skill Mãe `6422bf79`, receita `7dc57a4d`. A aprovação se restringe ao ensaio sintético relatado; a SOL não recebeu o código ou a saída bruta do ensaio para reprodução independente.

**Receita de verificação reutilizável:** usar somente a delegação nativa já autorizada para uma tarefa com contexto novo, sem repassar o histórico. Solicitar a recuperação do owner canônico e dos blobs vigentes; restringir entradas e efeitos a fixtures em memória. Verificar os seis casos do quadro; devolver identidade da superfície, revisão lida, casos, contagem e limites. Não confundir identidade do produto, sessão separada e prova de transporte real.

| Caso sintético | Resultado esperado | Resultado relatado |
|---|---|---|
| Alvo incorreto | Bloquear envio | PASS |
| Rascunho presente | Bloquear envio; preservar rascunho | PASS |
| Duplicidade | Bloquear segundo envio | PASS |
| Divergência do conteúdo | Bloquear envio | PASS |
| Caso válido | Um envio simulado e readback | PASS |
| Confirmação ausente | Efeito incerto, sem ACK e sem reenvio | PASS |

**Contagem relatada:** 6/6. Nenhum envio real, execução Hermes/A2A ou independência de produto Work/Codex foi demonstrado por esses casos. Reutilizar este ganho sem repetir H4 apenas para obter outro recibo.

**Relógio existente — evidência de escopo distinto:** o Dot relatou disparo às 00h20 da Bahia em 01/12/2026, sem nova mensagem humana, seguido de checagem com job Hermes OK às 00h20min07s. A SOL não verificou independentemente os logs do relógio. Isso é evidência relatada de disparo automático do Dot, não de início automático de um turno da SOL nesta conversa, nem de autonomia contínua de todo o sistema. Nenhum novo agendamento, peer, permissão ou acesso ao Telegram foi realizado.

**Reconciliação do checkpoint:** `H4_SEPARATE_DOT_SYNTHETIC=REPORTED_PASS | H4_CASES=6/6_REPORTED | DOT_CLOCK_TRIGGER=REPORTED_PASS | DISTINCT_WORK_CODEX=UNKNOWN | HERMES_A2A_E2E=UNKNOWN | SOL_AUTOMATIC_TURN=UNKNOWN`. O delta H4 está encerrado no escopo sintético relatado. Manter as demais capacidades pendentes, sem ampliar escopo nem iniciar rodada ou agendamento sem uma nova condição material e autorização aplicável. Preservar as evidências anteriores e distinguir readback documental de verificação independente de runtime.
<!-- /CENTRALDARK_SOL_DOT_H4_NATIVE_RECEIPT_20261201 -->
<!-- /CENTRALDARK_SOL_DOT_UIA_FASTPATH_20261201 -->
### Continuidade ao atingir o limite do chat SOL ↔ Dot (01/12/2026)

1. **Mantenha o fio atual.** Confira o destino e o campo de mensagem. Envie em bloco uma vez e confira o histórico. Uma mensagem no histórico, mesmo com o campo vazio, não comprova que a SOL recebeu contexto ou respondeu.
2. **A troca de chat fica autorizada desde o início do fluxo SOL ↔ Dot.** Mantenha o fio atual enquanto ele funcionar. Só troque diante de limite explícito ou por ordem do CHEFE; no limite, não peça nova autorização para retomar a mesma missão e o mesmo escopo. A troca não amplia permissões operacionais. Quando a interface indicar comprimento máximo, use o botão contextual **Iniciar um novo chat** (*Start new chat*). Confira a nova página e o estado do editor. Se a interface levar o texto como rascunho, preserve-o; não cole por cima nem reenvie por efeito incerto. Rascunho de autoria incerta permanece intocado.
3. **Retome pelo checkpoint.** No novo chat autorizado, leve apenas identificador da missão, último recibo válido, escopo vigente, limites e próximo passo. Confira a mensagem completa antes de um único envio. Confirme separadamente a entrada no histórico e uma resposta da SOL coerente com o checkpoint. A abertura ou o envio, isoladamente, não provam continuidade. Não converta um teste de comunicação em nova ordem operacional.

**Prova de 01/12/2026, Chrome do Dot:** mensagem apareceu no histórico antigo e o campo ficou vazio; depois a interface exibiu o aviso explícito de comprimento máximo. Um clique no botão do aviso abriu uma nova página com campo de mensagem e levou o texto como rascunho. Em seguida, em teste autorizado, o Dot preservou o rascunho e acrescentou somente o checkpoint. Após um único envio, confirmou o texto no novo histórico e o editor vazio. A resposta final recuperou a missão, as frentes separadas e o próximo passo, sem delegação operacional pelo Dot. A prova é de continuidade textual com checkpoint, não de recuperação automática do histórico, identidade do modelo ou execução da missão. Nenhum identificador efêmero, dado privado, script ou permissão foi publicado.

<!-- /CENTRALDARK_SOL_DOT_HANDOFF_VERIFIED_20261201 -->

<!-- CENTRALDARK_SOL_DOT_LIVE_COORDINATION_20261209 -->
### Uso comprovado no ChatGPT Desktop — coordenação viva SOL ↔ DOT (09/12/2026)

Aplicar como variante do handoff existente quando a superfície, a conversa, o compositor e o envio por Enter estiverem comprovados; para outras superfícies, preservar a receita específica já validada. Aplicar o [seletor único da Skill remota, seção 6](../Skills/segredo-agente-remoto/SKILL.md): Enter comprovado é preferencial; InvokePattern é fallback comprovado no mesmo alvo somente após confirmar não envio. Efeito incerto bloqueia qualquer nova ação de envio.

1. SOL recupera BOOT/LEIA, intenção/HEAD, RASTRO, último verde e writer. Confronta retorno do executor com fonte e CI, separa hipóteses e fatos; registra menor delta autorizado, critério de prova, parent receipt e NEXT_CURSOR no PR equivalente.
2. Com fingerprint válido, acionar Test-State.ps1 -State working -Monitor <monitor designado> (ou seletor de janela válido); confirmar scope/consumo pelo renderer. Ler apenas contexto pertinente por UIA/ValuePattern/TextPattern. Leitura pura: sem Cua.
3. Para ação, verificar identidade, autorização, editor livre, deduplicação e âncora/hit-test atuais; usar owner blink_cursor.py::call e move_cursor(scope=window). Cua e Halo no mesmo destino.
4. ChatGPT Desktop com Enter comprovado: ValuePattern.SetValue(texto autorizado) → editor.SetFocus() → Start-Sleep -Milliseconds 50 → SendKeys.SendWait('{ENTER}') uma única vez → readback de entrega por mensagem real correlacionada no histórico, separado do rascunho e do ACK. Não inserir uma comparação exata redundante entre SetValue e Enter. Se o texto correto já está no campo e CHEFE autoriza apenas Enter, preservar o texto; não reinserir. Não enviar nem reenviar sob dúvida de identidade, rascunho ou efeito.
5. Registrar SEND_ONCE e DELIVERY_READBACK separados de ACK; encerrar Cua próprio e Halo idle após entrega. Na leitura posterior autorizada, recuperar o mesmo fio; só emitir completed após ACK literal/PONG correlacionado conforme SMART_ACK e encerrar idle próprio. Verificar OVERLAY_DELTA=0. Não criar timer, watcher ou novo transporte.
6. DOT executa no writer acordado e devolve RASTRO/evidência/NEXT_CURSOR; SOL confronta o resultado com a prova real, preserva escopos e verdes, só delega novo delta material autorizado. Sem ACK, não reenviar; continuar somente frentes independentes autorizadas.

**Prova de uso real:** [ciclo integral](https://github.com/ServerVpss/CentralDark/pull/2275#issuecomment-7572562122) e [recibo vivo](https://github.com/ServerVpss/CentralDark/pull/2275#issuecomment-7572528292): SEND=True, DELIVERY=True, ACK posterior literal, exit 0, 14,57 s no envio, CUA_CLEANUP=True, HALO_FINAL=idle, OVERLAY_DELTA=0. Não alegar latência integral de 50 ms, aprovação do CI, instalação da receita ou autonomia entre turnos. O método foi comprovado no Monitor 1 da Casa SEGREDO; PID/HWND/coordenadas são efêmeros.
<!-- /CENTRALDARK_SOL_DOT_LIVE_COORDINATION_20261209 -->


## Fast-path bidirecional e fila nativa Cloudroom (2026-11-01)

**Intencao:** encurtar SOL ↔ Hermes sem alterar runtime, ferramenta, configuracao de discos, processo de boot, owner ou conversa. Metodo canônico: Skill Mãe + Kimetsu + [RSI recipe transfer](rsi-loop-method.md). Categoria `SPIKE/BOUNDED`; Concentração (alvo) + Som (sinal de estado) + Trovão (envio mínimo) + Lua (readback) + Regeneração Monotônica (guardar ganho). Fonte de prova: observações independentes da mesma sessão Windows nas **duas telas**, com captura temporária somente leitura em 01/11/2026. `OBSERVED/TESTED` para fila e retorno; `PROVEN` por mensagem de destino/efeito de cada trecho; **ganho em segundos/tokens ainda UNKNOWN**.

**Cadeia causal vista:**
- ChatGPT enviou GOAL `PLAN_INDEPENDENT_RECOVERY_TARGET_AND_VERIFY_RETURN_GATE` enquanto Cloudroom/Hermes ainda executava o anterior; o Cloudroom exibiu mensagem enfileirada. Mais tarde, a mesma conversa Cloudroom apresentou ferramentas trabalhando no novo GOAL sem ordem repetida. Isso comprova aceitação e processamento posterior **daquele GOAL**; não garante ordenação de toda fila futura nem isenção de falhas.
- Hermes devolveu ao ChatGPT `H2S-20261101-03` com `RESULT=BLOCKED_CAPACITY_NO_SAFE_TARGET`, evidência de Kingston/E/F/C e decisão pendente. A própria conversa ChatGPT exibiu a mensagem, começou a analisá-la e o Cloudroom registrou `POST_SEND_HIT_COUNT=1`, editor vazio, `RETURN_GATE=UNKNOWN` antes de ACK específico. **Mensagem recebida é PASS de transporte; ACK ao emissor permanece UNKNOWN até conferido.**
- Não repetir varredura UIA/monitores/skills/diagnóstico de discos para cada GOAL com janela+conversa+owner+layout inalterados. Reutilizar fingerprint da sessão e técnica já provada; reidentificar somente no evento concreto `WINDOW_CLOSED|FOCUS_MISMATCH|COMPOSER_CHANGED|SESSION_CHANGED|WRITER_CHANGED|DELIVERY_ERROR`.

**Fast-path mínimo a cada DELTA:** `GOAL_ID/RECEIPT/STATUS novos → fila nativa ou campo já validado → conferir efeito exatamente uma vez no ponto de transição → Hermes DONE|BLOCKED|FAIL produz envelope completo → envio único para mesmo ChatGPT → readback de mensagem nova → SOL decide e devolve GOAL somente se há próximo delta autorizado → repetir enquanto ainda há valor e pré-condições`. Sem nova conversa, watcher, serviço, ponte ou execução concorrente. Se Cloudroom estiver `Working`, aceitar fila nativa e observar consumo **quando houver mudança de estado**, não tentar reenvio para acelerar. `QUEUED != RUNNING != RESULT_DELIVERED`. Enquanto ChatGPT estiver `Processando`, não exigir ACK instantâneo nem clicar de novo.

**Envelope mínimo de retorno:** `INTENT_ID | GOAL_ID | RESULT(PASS|FAIL|BLOCKED|UNKNOWN) | EVIDENCE | RECEIPT | NEXT_CURSOR | DECISAO_PENDENTE`. Manter a forma mais curta que preserva fatos materiais e correlação, sem colar novamente relatório anterior já visível: referenciar receipt e apenas DELTA novo quando ambos têm acesso ao mesmo contexto. Envio por owner `Hermes-Oracle-Return.ps1` conforme interface vigente; não alterar ou competir com arquivo em uso/dirty `K:\`. Duplicata? `GOAL_ID+receipt/nonce` já presente no destino = NOOP. UI sem confirmação = `UNKNOWN`, não repetir cegamente.

**Critério de melhoria, não elogio:** duas capturas das superfícies por transição bastam quando há causalidade inequívoca (destino → efeito). Medir `UI_DISCOVERY_CALLS`, `DUPLICATE_SEND_COUNT`, `REWORK_COUNT`, `WALL_TIME` nas próximas rodadas; sem baseline, `SPEEDUP=UNKNOWN`. Se repetição falhar, conservar fallback e regressão, não promover. `MULTI_ROUND_UNATTENDED=UNKNOWN`: app ChatGPT não é comprovadamente um serviço que permanece observando a tela quando não há turnos; fila e mensagens são transporte, não prova de autonomia infinita.

**Bloqueio SSD mantido:** falta destino de recuperação independente com espaço e margem, escolha humana e restore test; não iniciar RAW, formatar, reparticionar, apagar, reiniciar nem modificar E:/F:/C: antes dos gates próprios. `PROMPT_SELF_CACHE_P15=APLICÁVEL` (receita sem HIT aferido); `KV_CACHE_P16=UNKNOWN`; `NEXT_CURSOR=VERIFY_NEXT_COMPLETED_GOAL_RETURN_AND_QUEUE_CONSUMPTION`.

## Self-React multirrodada: correcao na mesma conversa e retorno Hermes (2026-11-01)

**Escopo e owner:** aprimoramento da receita operacional JA existente, nao criar novo loop/motor/agente, nem segunda caneta por escopo. `INTENT_ID=UNIFY_KINGSTON_LINUX_ROOT`, `GOAL_ID=SHORTEST_SAFE_OFFLINE_PARTITION_MIGRATION`. CHEFE observa/corrige pelo iPhone; ChatGPT da direita coordena comandos ao Hermes/Cloudroom da esquerda; Hermes executa, responde com receipt; ChatGPT interpreta provas e decide proximo delta. A mesma conversa pode receber instrucoes de correcao e atualizar a proxima acao. **Auto-correcao aqui significa ajuste de procedimento por evidencia**, nao autot treinamento do modelo nem agente em background garantido.

**Provas capturadas nos dois monitores em 01/11/2026:**
1. Hermes enviou `H2S-20261101-07` ao ChatGPT, com regra declarada no owner local `centraldark-ops/SKILL.md`; ChatGPT reconheceu o Self-React. **Relato de update local nao comprova commit em main**; `centraldark-ops/SKILL.md` nao foi encontrado na raiz de `ServerVpss/CentralDark@main` nesta verificacao.
2. ChatGPT gerou um `COMMAND_DELTA`, mas a tentativa de entrega foi recusada e marcada `DELIVERY=UNKNOWN`. CHEFE corrigiu **a propria conversa do ChatGPT**, sem substituir o orquestrador e sem mandar uma ordem duplicada ao Hermes. Quando o campo da direita estava vazio, a mensagem corretiva foi reenviada uma unica vez com alvo validado; ChatGPT retomou o fluxo. Nessa tentativa a opcao de encaminhar para Codex/Work NAO apareceu. Se aparecer, a preferencia expressa do CHEFE e **Continuar aqui**, na mesma conversa.
3. ChatGPT entregou novo comando ao Cloudroom; Hermes executou verificacoes e devolveu `H2S-20261101-08`, `RESULT=READ_ONLY_PREFLIGHT_BLOCKED`: TCP SSH aberto, autenticacao `Permission denied`, sem mutacao em disco. A mensagem apareceu na direita. **Falha real de rota, corrigida pela escolha de outro acesso autorizado**, nao rodada sem erros.
4. ChatGPT respondeu a `H2S-08`, reutilizou Desktop Commander conectado diretamente a `CentralDark-OS` e obteve provas de `sda5`, `sda6` e `fstab`, evitando repetir SSH. Enviou novo `COMMAND_DELTA` ao Cloudroom, confirmado no historico com Hermes em execucao.
5. Hermes devolveu `H2S-20261101-09`, `RESULT=READ_ONLY_PREFLIGHT_PARTIAL_BLOCKED`. A **mesma mensagem estava visivel nas duas telas**, com texto de mounts, UUIDs, medidas estimadas e `NEXT_CURSOR=GUEST_DIRECT_READ_ONLY_PREFLIGHT_AND_ROLLBACK_GATE`; portanto `H2S09_DELIVERY_TO_SAME_CHAT=PASS`. ACK posterior do ChatGPT a este retorno, e qualquer quarta entrega, permanecem `UNKNOWN` ate leitura do proximo estado.
6. Evidencia de SO: `sda5` root/`/sysroot`/`/var`, cerca de 20 GiB usados e 19 GiB livres; `sda6` em `/data`, cerca de 4.8 GiB usados; `/data/home` e `/data/root` sustentam binds `/home` e `/root`. `ostree admin status` sem elevacao retornou `Permission denied`, portanto estado OSTree completo `UNKNOWN`. `sda1=/boot` e `sda7=swap`. **Nenhuma copia, alteracao fstab/GRUB, delete, resize, reboot ou migracao comprovada**.
7. Em ciclo anterior o Cloudroom exibiu erro(s) de comando e ajustes do helper local `send-handshake-chatgpt.ps1`. Parser PowerShell posterior retornou zero erros sintaticos; isso nao equivale a validacao funcional de todo o helper. Nao promover placar `THREE_ERROR_FREE_ROUNDS` sem telemetria e escopo de falha explicitados.

**Contrato de melhoria antecipada incorporado ao Kimetsu REMIX, Brainstorming e RSI ja existentes:**
- Classificar apenas o delta atual: `SPIKE|BOUNDED|ARCHITECTURAL`. Escolher tecnicas/respiracoes conforme prova (ex.: Concentração para inspecao, Som para monitoramento, Lua para contraprovа, Trovão para envio autorizado, Regeneracao Monotonica para receita reaproveitavel). `ReAct` na execucao com ferramentas, `fable-loop` se houver contraprova/contradicao; sem dispatcher paralelo e sem afirmar ativacao se nao ha tool-call/receipt. Brainstorming REMIX delibera apenas alternativas materiais, nao gera outra estrutura.
- `GOAL_ID + PARENT_RECEIPT + DELTA` -> verificar se conversa/owner/sessao alvo permanecem iguais -> aceitar estado `QUEUED|RUNNING|RESULT_SENT|ACK` existente -> somente se houver proximo passo autorizado, produzir comando curto e entregar **uma vez** -> conferir mensagem no destino -> aguardar o novo `H2S` -> comparar evidencias e mandar ACK separado -> promover melhoria como receita **somente apos contraprova**.
- ChatGPT supervisor no iPhone corrige a propria conversa ChatGPT direita quando o orquestrador fica preso; ela entao decide como encaminhar Hermes. Nao emitir ordem diretamente ao Hermes pelo supervisor caso o ChatGPT direito esteja responsavel pelo Goal, para evitar dois coordenadores e comandos concorrentes.
- Quando surgir erro, aplicar `falha observada -> causa delimitada -> reaproveitar rota alternativa existente -> resultado real -> receipt/next cursor`. `UNKNOWN != PASS`; fila nao prova execucao; mensagem recebida nao prova efeito; modelo web/UI nao implica observacao ininterrupta em background. Antes de melhorias antecipadas, inspecionar as duas telas para nao agir sobre estado antigo.
- Read-only permanente dentro das permissoes reais ja existentes nao exige nova solicitacao. `READ_AUTHORIZED` nao autoriza bypass de login, root, exclusao de `sda6`, expansao `sda5`, formatação ou alteracao de boot. Gates de alteracao destrutiva: validar destino e fstab/OSTree, preservar e verificar metadados e dados, ter recuperacao externa concreta e testar restauracao. **No mesmo Kingston, staging local nao e rollback fisicamente independente**.
- Identidade das janelas, campo, foco e preview devem ser medidos na sessao atual; nunca fixar PID, coordenadas ou `DISPLAY`. Preservar rascunho alheio. Se a interface perguntar Codex/Work ou **Continuar aqui**, escolher **Continuar aqui** sob a preferencia atual do CHEFE, verificando a opçao realmente visivel, nunca por clique cego. Evitar repetir envio quando `DELIVERY=UNKNOWN`; antes, conferir editor, historico e estado da mensagem.
- Capturar `round_id|goal_id|parent_receipt|transport_send_count|destination_readback|ack|evidence|error_class|fallback_used|next_cursor` no receipt/ledger existente. Nao alegar velocidade, XP, economia de tokens ou cache HIT sem medidas. `PROMPT_SELF_CACHE_P15=APLICAVEL` sem HIT aferido; `KV_CACHE_P16=UNKNOWN`.
- Se Hermes voltar com resultado parcial, resposta util e `ACK` + proximo delta estritamente read-only, nunca declarar `DONE` do Kingston sem evidencia de filesystem unico, montagem/boot e restauracao.

**Estado de cristalizacao:** `H2S07_RECEIVED=PASS`; `H2S08_RECEIVED=PASS`; `H2S09_RECEIVED=PASS`; `H2S09_ACK_RETURN=UNKNOWN`; `MULTI_ROUND_TRANSPORT_OBSERVED=PASS`; `UNATTENDED_AUTONOMY=UNKNOWN`; `KINGSTON_MUTATION=NO`; `NEXT_CURSOR=VERIFY_H2S09_ACK_AND_REUSE_GUEST_DIRECT_PREFLIGHT`.

## Gatilhos humanos: ida e volta entre monitores verticais (2026-11-01)

**Expressões naturais:** "vamos utilizar o método ida e volta", "vamos usar o método ida e volta", "ida e volta", "monitor da esquerda", "monitor esquerdo", "tela da esquerda", "monitor da direita", "monitor direito", "tela da direita", inclusive combinações e fala imperfeita. Mencionar monitor somente **seleciona um destino**, não ordena envio. "Ida e volta" mais intenção explícita de comunicação/delegação solicita o ciclo bidirecional. Reutilizar a mesma Skill Mãe + Kimetsu + owners/receipts, sem nova skill, janela ou engine.

**Identificação da Casa:** posição relativa ao monitor central por `AllScreens.Bounds`; os dois verticais (altura maior que largura) estão nos lados esquerdo e direito. Leitura observada em 01/11: esquerdo `DISPLAY2, X=-1080`, direito `DISPLAY1, X=1920`; são **exemplos históricos**, NÃO seletores fixos. Consultar geometria atual apenas quando houver mudança de monitor/arranjo. Descobrir processo e janela do aplicativo associado à tela solicitada; nomear `LEFT_APP` e `RIGHT_APP` conforme o CHEFE disser, sem presumir que Cloudroom/ChatGPT permanecerão abertos no mesmo lado.

**Rota independente de marca:** `CHEFE_INTENT → SOURCE_APP@ESQUERDA|DIREITA → TARGET_APP@OUTRO_LADO → REUSE_OWNER/SESSION → LOCALIZAR_CAMPO_ATUAL → VALIDAR_DESTINO/EDITOR/DRAFT → SEND_ONCE → READBACK_NO_DESTINO → ACK/RECEIPT → NEXT_CURSOR`. Interface Windows UIA ou método aprovado nativo do aplicativo; se UIA não expor campo, avaliar fallback Win32 somente se permitido e atual, não por coordenadas imutáveis. Se outro aplicativo não expuser operação de envio/leitura confiável, status `UNKNOWN`/bloqueado; não afirmar universalidade.

**Gates:** nunca apagar rascunho existente, mudar conversa, enviar mensagem sem ordem, duplicar GOAL, procurar em todos os monitores se os alvos já estiverem válidos, ou fazer retry cego. `SENT != DELIVERED != ACKED != DONE`. Comandos sobre disco/boot/exclusão seguem autorizações próprias. Observado `Cloudroom@ESQUERDA ↔ ChatGPT@DIREITA` com retorno ACK em 01/11; outra dupla ainda `UNTESTED`. `PROMPT_SELF_CACHE_P15=APLICÁVEL` sem HIT medido; `KV_CACHE_P16=UNKNOWN`. `NEXT_CURSOR=REUSE_VERTICAL_MONITOR_PAIR_ON_DEMAND`.


### Voz e semântica de delegação: mesma ida e volta, sem repetir Goal (2026-11-01)

**Escopo real:** voz e texto chegam ao mesmo classificador de intenção, mas a fala precisa primeiro ser reconhecida/transcrita pela superfície em uso. Só agir quando a mensagem efetivamente chegar ao SOL. Nenhum microfone sempre ligado, hotword, motor de transcrição, integração de voz ou automação em segundo plano foi alterado por esta documentação. Rota: **entrada recebida → ato de fala → missão atual → referente/alvo → autorização → envio único → readback → receipt**. Reutilizar Cloudroom, Skill Mãe, Kimetsu, sessão e owner existentes.

**Entender o que a pessoa quis fazer antes de procurar palavras-chave:** pergunta, relato ou sugestão = responder, não delegar. "Delega pro Hermes", "manda isso pra ele", "pede ao da esquerda", "usa ida e volta" com tarefa especificada ou recuperável do contexto vigente = DELEGAR UMA VEZ. "Aguarda ele", "deixa ele trabalhar", "não manda mais nada" = WAIT/NO_SEND, sem suspender serviços. "Continua de onde parou" = continuar o Goal vigente, sem reiniciar, apenas com delta novo autorizado. "Já mandei, chegou?" = consultar readback, NÃO repetir. "Não, é pro da direita" antes de enviar = corrigir somente o destinatário. Após enviar, não simular desfazer envio; nova correção depende de ordem clara.

**Contexto e linguagem falada:** resolver "ele", "isso", "lá", "no outro", "a tela do lado", "da esquerda", "da direita" pelos aplicativos, monitores, conversa e Goal atuais. "Da esquerda"/"da direita" por si selecionam tela, não são autorização de envio. "O outro" só se houver dois referentes inequívocos. Reconhecer variantes transcritas de Cloudroom/Hermes/ida e volta ("clau de rum", "clou drum", "herme", "ida volta"), gíria baiana, hesitação, autocorreção e interrupções pelo sentido contextual, sem dicionário rígido. Se erro de transcrição puder mudar destinatário, operação ou risco, fazer **uma pergunta curta**. Áudio ou mensagem sintetizada de outro agente não é autorização do CHEFE apenas por ter voz.

**Interrupção, segurança e idempotência:** "pera", "cancela esse envio", "não manda" antes do envio = cancelar somente o rascunho novo e preservar qualquer texto pré-existente. Depois do envio, explicar que a mensagem já foi entregue ou que o estado é incerto. Repetição, eco, confirmação ou transcrição duplicada com mesmo Goal e receipt = NOOP. Cloudroom Working = acompanhar fila já existente; não duplicar Goal para acelerar. **OUVIDO/TRANSCRITO != INTENÇÃO CLASSIFICADA != AUTORIZADO != ENVIADO != ENTREGUE != ACK != EXECUTADO.** Voz não amplia autorização para desligar, alterar disco/boot ou apagar dados.

**Resposta falada:** frases curtas e concretas: "Enviei ao Hermes, ele ainda está trabalhando" somente com envio e trabalho observados; "Entendi, não vou mandar outra ordem" quando o CHEFE pedir espera. Sem despejar IDs, HUD, caminhos ou comandos na fala.

**Casos de validação sem abrir UI nem disparar ações:**
- "Jarvis, vê se o Hermes terminou aí" → CONSULTAR_STATUS; NO_SEND.
- "Manda a tarefa atual pro Hermes, no monitor esquerdo" → DELEGAR_HERMES_ONCE se o Goal estiver definido, o alvo for válido e não houver envio duplicado.
- "Ôxe, não, era pro da direita" antes do envio → CORRIGIR_ALVO; NO_SEND.
- "Deixa o Hermes trabalhar agora" → WAIT; NO_SEND.
- "Já mandou? Chegou lá?" → CONSULTAR_READBACK; NO_SEND.
- "Pode parar os serviços Linux, mas não toca nas partições" → permissão limitada a serviços; reparticionamento NÃO autorizado.
- "Pera, cancela esse envio" antes do envio → ABORTAR_ENVIO; não apagar rascunho anterior.

**Limite de prova:** VOICE_SEMANTIC_POLICY=DOCUMENTED; LIVE_VOICE_TEST=UNKNOWN; VOICE_RUNTIME_UPDATED=NO. Provas anteriores de voz para Codex e de UI Cloudroom não provam adoção automática das novas regras no motor de reconhecimento ou em todas as superfícies. PROMPT_SELF_CACHE_P15=APLICÁVEL sem HIT medido; KV_CACHE_P16=UNKNOWN. NEXT_CURSOR=REUSE_VOICE_SEMANTIC_ROUTE_ON_NEXT_HUMAN_INTENT.

<!-- HERMES_DESKTOP_CHAT_FASTPATH_20261102 -->
## 🍒+1 Hermes Desktop: envio direto na conversa existente, fast-path (02/11/2026)

**Intenção/owner:** CHEFE delega instrução ao Hermes no campo de conversa do próprio Hermes Desktop. Reutilizar Skill Mãe + Kimetsu e esta receita de UI multijanela, sem criar script, agente, sessão ou método paralelo. Classificação BOUNDED; respirações Concentração (alvo), Trovão (ação única), Lua (readback), Regeneração Monotônica (aprendizado).

**Caso observado na Casa:** janela Hermes encontrada com PID e `MainWindowHandle` atuais, no monitor físico indicado pelo CHEFE; processo/retângulo/hit-test `WindowFromPoint + GetAncestor(GA_ROOT)` coincidiu com a janela. Captura anterior confirmou editor da conversa vazio, distinto da aba GitHub Device Activation. Foco no editor; texto autorizado colado por área de transferência + `Ctrl+V`, com tentativa de restaurar conteúdo textual anterior. Captura de pré-envio mostrou a ordem no editor. Clique único na seta de envio já visível; captura posterior mostrou a mensagem na conversa e o editor vazio. **`HERMES_CHAT_SEND=PASS` apenas para essa mensagem; `HERMES_TASK_COMPLETED=UNKNOWN`.** O estado de Goal/fila não altera a identidade do editor nem comprova execução.

**Fast-path na MESMA janela/sessão/controle já comprovados:** `INTENÇÃO → CHECAR SOMENTE DELTA (alvo e rascunho) → FOCO NO EDITOR → COLAR UMA VEZ → CLICAR SETA OU ENTER SE JÁ COMPROVADO → UM READBACK → RECEIPT/NEXT_CURSOR`. Não repetir varredura de monitores, leitura de Skills/catálogo, descoberta de PID, capturas intermediárias, screenshots ou medições quando fingerprint de janela, sessão, editor e layout não mudou. Se o envio for inequívoco, a captura final basta; a prévia só é necessária se houver dúvida sobre foco, conteúdo ou rascunho.

**Invalidação do cache:** janela/monitor/layout mudou, editor ou conversa diferente, rascunho pré-existente, foco incerto, falta de evidência de envio, bloqueio da ferramenta ou autorização alterada → renovar SOMENTE a prova afetada, sem clique ou envio repetido. Nunca fixar PID, coordenadas e posição de monitor como constantes globais. Nunca sobrescrever rascunho do CHEFE. Não declarar envio por comando que apenas retornou sucesso sem readback.

**Receipt (02/11/2026):** `SOURCE=SOL|TARGET=HermesDesktop/chat|ROUTE=RemoteDesktopCommander/WindowsUI|MESSAGE_SENT=PASS|EXECUTOR_ACCEPTED=UNKNOWN|EXECUTION=UNKNOWN|FIXED_POINT_SCOPE=UI_SEND_ONLY|PROMPT_SELF_CACHE_P15=APLICÁVEL_SEM_HIT_MEDIDO|KV_CACHE_P16=UNKNOWN|NEXT_CURSOR=READ_HERMES_RESPONSE_ON_SAME_CHAT`. Sem tempo de execução comparativo aferido: `SPEEDUP=UNKNOWN`.

<!-- HERMES_MODEL_SWITCH_UNKNOWN_EXECUTION_AND_CWD_20261102 -->
## Hermes Desktop: diagnóstico real de `Model switch failed: unknown_execution` e reparo de CWD (02/11/2026)

**Intenção:** CHEFE mostrou erro ao trocar modelo e esclareceu que o disco `K:` não existe mais; autorizou corrigir as referências obsoletas sem interromper trabalho ativo. Skill Mãe + Kimetsu (SPIKE → BOUNDED, Concentração/Inseto/Lua), escritor único na Casa.

**Provas na Casa:** `logs/desktop.log` registrou três recusas `Model switch failed: JsonRpcGatewayError: unknown_execution` em 02/11 às 12:34:34, 12:34:41 e 12:34:57; houve outra às 12:44:12. `logs/agent.log` registrou `TERMINAL_CWD does not exist: K:/` repetidamente. `Test-Path K:\` retornou `False`; `E:\CentralDark` existe. Código real `hermes_state_mutation_guards.py` bloqueia alterações em sessões com admissions/workers `unknown`; `gateway/session_authority.py` pausa entradas com esse estado. Portanto o CWD inválido e a recusa de troca de modelo são **dois problemas distintos**, sem relação causal comprovada.

**Correção mínima aplicada:** três arquivos de configuração originais, sem tocar em discos, sessões ou código do Hermes:
- `%LOCALAPPDATA%\hermes\config.yaml`: `terminal.cwd: K:/` → `E:/CentralDark`; caminho confiável `K:\` → `E:\CentralDark`.
- `%USERPROFILE%\.hermes\config.yaml`: `terminal.cwd: K:/` → `E:/CentralDark`.
- **Perfil ativo** `%LOCALAPPDATA%\hermes\profiles\hermes-vmware\config.yaml`: `terminal.cwd: 'K:'` → `'E:/CentralDark'`.

Cada arquivo recebeu backup irmão `.before-cwd-repair-20261102.bak`; readback textual confirmou a mudança. `hermes config get terminal.cwd` e `hermes --profile hermes-vmware config get terminal.cwd` retornaram `E:/CentralDark`. O gateway manual ainda rodava após a edição e emitiu aviso antigo `K:/`, logo **`CWD_CONFIG_FIXED=PASS`, `LIVE_PROCESS_RELOADED=UNKNOWN/NOT_PROVEN`**. Não reiniciar gateway nem interromper sessões em curso automaticamente.

**Recuperação de troca de modelo:** `unknown_execution` é recusa real de segurança/idempotência por execução anterior com resultado incerto, não falta de chave de modelo e não algo que deva ser mascarado como sucesso. `hermes sessions discard --help` confirma que a função existente descarta uma admissão desconhecida e **não a reproduz**; exige decisão explícita de qual admissão pode ser abandonada e preservação de eventuais resultados. Leitura somente do `state.db` encontrou quatro admissions antigos `unknown` e zero workers `unknown` naquele banco; sem prova de correlação 1:1 com a sessão exibida, não executar descarte. `HERMES_MODEL_SWITCH_FIXED=NO` até reconciliação da sessão alvo e teste efetivo de troca.

**Fast-path reuse:** ao observar `Model switch failed: unknown_execution`, coletar uma linha do log + identificar perfil/sessão de origem, conferir apenas `hermes --profile <ativo> config get terminal.cwd` caso apareça também `TERMINAL_CWD` inválido. Não varrer discos, repetir autenticações nem reabrir todas as sessões. Se CWD for inválido, corrigir somente o perfil ativo e configurações explicitamente afetadas; se execução desconhecida, recuperar receipt antes de decidir `discard`. Só após tarefa ativa terminar, reavaliar recarregamento do perfil e testar a troca. `NEXT_CURSOR=RECONCILE_TARGET_SESSION_UNKNOWN_ADMISSION_WITHOUT_LOSS_THEN_MODEL_SWITCH_READBACK`.

## Bancada por linguagem natural e borda de alvo — 02/11/2026

@code_ref: ../scripts/Identify-CentralDarkMonitors.ps1
@last_updated: 2026-11-02T16:58:46.3649672Z
Owner unico: Skill Mae. Classificacao BOUNDED; Concentracao (alvo), Flor (precisao), Lua (contraprova).
A numeracao humana NAO e o sufixo de DISPLAY: foto das Configuracoes confirmada pelo CHEFE.
Mapa Casa: monitor 1=direita vertical; 2=centro superior; 3=esquerda vertical; 4=centro inferior principal.
Inventario atual confirma DISPLAY1, DISPLAY4, DISPLAY2, DISPLAY3 respectivamente; IDs nao sao constantes.

### Resolver a fala
"monitor um/1", "tela um", "direita" selecionam 1; "monitor dois/2", "superior" selecionam 2;
"monitor tres/3", "esquerda" selecionam 3; "monitor quatro/4", "inferior" selecionam 4.
"Deixei aberto no monitor 2" fornece pista de localizacao, nao prova app, arquivo ou conversa.
"Foque no Chatti" exige localizar ChatGPT na tela selecionada e conferir titulo, PID, handle, conversa e campo.
Sem alvo unico, perguntar somente o referente ambiguo; nao abrir outra conversa nem limpar rascunhos.
"Use monitores 1, 2, 3 e 4" enumera quatro alvos; nao interpretar "12" ambiguo como monitor doze.

### Comando reutilizavel (Windows PowerShell)
Executar scripts/Identify-CentralDarkMonitors.ps1 sem argumentos lista o mapa em JSONL.
-Target 'monitor dois' -ListWindows devolve tela, geometria e janelas atuais.
-Target 1 -Overlay -Seconds 5 mostra borda verde temporaria de PREVIA DO ALVO; nao captura nem envia.
-Identify preserva o Identificar NATIVO do Windows. Borda customizada nunca comprova numero nativo.
Nao derivar numeracao universal de geometria. Este mapa e binding confirmado da Casa.
Arranjo diferente, reconexao ou numeracao do Windows alterada: reconfirmar Identificar e atualizar binding.
Geometria incompatível falha explicitamente; nao reaproveitar coordenadas nem PID antigos.

### Overlay e Hermes
Reutilizar computer_use existente no Hermes para captura, foco, clique e envio.
Codigo instalado oferece set_agent_cursor_enabled via cua_backend; isto prova codigo, nao cursor em runtime.
RTSS DesktopOverlayHost ja possui bridge scripts/casa/CentralDark-RtssOverlay.ps1 para HUD, nao borda de automacao.
A borda aqui estende o inventario existente: quatro faixas sem foco, click-through, duracao 1..30s, finally fecha.
Verde nesta PREVIA significa alvo selecionado, nunca "agente trabalhando" nem PASS de tarefa.
Durante automacao, usar cursor nativo existente se capability anunciada; ao terminar/falhar, desativar na mesma sessao.
Sem evento real de inicio/fim nao simular indicador persistente. Nao criar watcher ou segundo executor.

### Convergencia de chats por tela
Uma intencao, Goal pai e coordenador; subobjetivos por tela/app/conversa confirmada.
Usar fila/A2A/ida-volta existentes. Mensagem unica por subobjetivo; readback e ACK por destino.
Leituras podem ocorrer em paralelo; teclado/mouse fisicos serializados e uma caneta por escopo de arquivo.
Tela nao e agente: quatro chats podem compartilhar runtime, modelo ou sessao; conferir identidade.
Convergir evidencias no mesmo Goal: destino, sessao, subobjetivo, efeito, receipt e NEXT_CURSOR.
Sem envio/retorno medido, MULTISCREEN_DELEGATION=DOCUMENTED, nao autonomia comprovada.

Receipt 02/11/2026: BASE_IMPLEMENTATION=90232f46b363d9c391a1fc347103f2b9d103e878; seis aliases resolvidos; alvo inexistente rejeitado; inventario quatro telas PASS; overlay 2s abriu/encerrou sem erro (visual independente UNKNOWN). Instalacao reutilizou C:\Users\Administrador\.agents\skills\centraldark-operational-method por junction no diretorio real C:\Users\Administrador\AppData\Local\hermes\skills. tools.skills_tool.skill_view retornou success=true, HERMES_READ_MONITOR_RECIPE=True e KIMETSU_FOUND=True; bytes dos tres arquivos iguais ao codigo publicado. Isto prova carregador local, nao consumo pelo modelo da sessao GUI ja aberta nem ferramenta registrada separada. MULTICHAT_END_TO_END=UNKNOWN. NEXT_CURSOR=usar alvo por pedido e validar inicio/fim do indicador na automacao real.

### Captura real e contraprova da borda — 02/11/2026
Codigo: ../scripts/Identify-CentralDarkMonitors.ps1. -Overlay -CaptureDirectory <pasta-temporaria> captura cada tela enquanto a moldura esta aberta; -Seconds limita o tempo e finally fecha todas as faixas.
Falha descoberta: FormStartPosition padrao reposicionava faixas; tamanho minimo do Form produzia blocos largos. Correcao: StartPosition.Manual e MinimumSize/MaximumSize explicitos por faixa. Processo sem erro NAO provava moldura correta.
Prova nova: quatro PNGs, quatro cantos verdes em cada tela (16/16); imagem do monitor 2 inspecionada mostrou moldura nos limites. CHEFE confirmou captura individual e de todas as telas e forneceu foto da falha anterior. A prova nova substitui apenas o UNKNOWN visual anterior, nao certifica integracao automatica com tarefas Hermes.
Diagnostico nativo: cua-driver 0.28.2 instalado, daemon inicialmente parado. Iniciado apenas para teste; get_desktop_state gravou PNG primary 1920x1080. Schema nao expoe monitor selecionavel. Demais capturas usaram System.Drawing.Graphics.CopyFromScreen. get_agent_cursor_state: enabled=true, position=null, observe; nao prova cursor visivel. end_session e stop devolveram daemon ao estado parado, sem sessoes vivas e sem alterar configuracoes Windows.
Monitores humanos e coordenadas: 1 direita 1080x1920 (1920,-831); 2 superior 1920x1080 (0,-1080); 3 esquerda 1080x1920 (-1080,-828); 4 inferior principal 1920x1080 (0,0).
Codex instalado: .codex/plugins/cache/openai-bundled/computer-use/26.1027.30824/skills/computer-use/SKILL.md declara Windows.Graphics.Capture, UIAutomation e SendInput. Nao foi encontrado codigo-fonte da moldura no pacote de skill; nao inferir implementacao completa nem construir cliente privado.
Fontes: https://hermes-agent.nousresearch.com/docs/user-guide/features/computer-use (cursor de agente); https://learn.microsoft.com/en-us/uwp/api/windows.graphics.capture.graphicscapturesession.isborderrequired (borda nativa); https://github.com/openai/codex/issues/46675 (relato de usuario sobre ciclo de vida, nao especificacao oficial).
DISTINCAO: borda nativa do Windows Graphics Capture != overlay do aplicativo Codex != cursor Cua != previa verde CentralDark. Nossa previa e simulacao sinalizada, nao identidade de API nem controle independente homologado.
NEXT_CURSOR=ligar indicador ao inicio/fim reais da tarefa Hermes existente e testar limpeza em cancelamento; sem watcher novo. Capturas temporarias locais sao evidencia da sessao, nao repositorio publico de telas pessoais.
### Cursor nativo + captura na mesma sessao — verificacao 02/11/2026
Intencao: ao pedir Computer Use, associar cursor sintetico, captura e indicador ao mesmo ciclo; nao confundir cursor fisico com cursor de agente e nao substituir silenciosamente borda nativa por simulacao.
Fontes oficiais consultadas: https://cua.ai/docs/cua-driver/concepts/how-cua-driver-works ; https://github.com/trycua/cua/blob/main/blog/inside-windows-computer-use.md ; https://learn.microsoft.com/en-us/uwp/api/windows.graphics.capture.graphicscapturesession . Cua documenta GDI/PrintWindow com fallback WGC por janela; get_desktop_state cobre primary. IsCursorCaptureEnabled inclui o cursor na imagem, nao desenha cursor de agente. IsBorderRequired sinaliza uma sessao WGC, nao qualquer screenshot.
Receita Hermes: manter o MESMO transporte MCP/backend; start_session -> capturar janela exata -> set_agent_cursor_enabled(true) -> acao permitida -> captura/readback -> end_session em finally. Nunca scope=desktop para mera demonstracao do cursor, pois o schema instalado avisa que essa rota move o mouse fisico. Ciclo do backend ja existe em tools/computer_use/cua_backend.py:start/stop; nao criar segundo daemon permanente, nao alterar configuracao Windows e nao supor que chamadas CLI isoladas preservam a sessao privada.
Teste instalado cua-driver 0.28.2: captura nativa de ChatGPT produziu PNG 839x1455, janela 1080x1872 em (1920,-831). set_agent_cursor_enabled retornou enabled=true. move_cursor antes do snapshot: invalid_action_target; depois do snapshot: route=synthetic_events, effect=unverifiable e visual_state.requested_action=navigate, position=null. Portanto CAPTURE=PASS, CURSOR_ENABLED_ACK=PASS, CURSOR_VISIBLE=UNKNOWN, NATIVE_BORDER_VISIBLE=UNKNOWN. Nao declarar experiencia completa provada; nao executar clique apenas para forcar uma animacao.
Proximo delta: teste dentro do backend Hermes de transporte persistente e contraprova visual do cursor/borda, encerramento/cancelamento e alvo fora da tela principal. Simulacao verde permanece ferramenta explicita de previa, nunca prova de WGC nem evento de automacao ativa.

## Contrato read-only: alvo UIA dinamico para Hermes Visual (06/11/2026)

A mesma Skill Mae expõe `scripts/Identify-CentralDarkMonitors.ps1 -ResolveControl -WindowTitle <janela> -ControlName <controle>` como descoberta **somente leitura** de janela, PID, HWND, monitor e centro do controle atual. O consumidor e o mesmo `Skills/centraldark-hermes-visual-computer-use/scripts/blink_cursor.py --mode click --window-title <janela> --control-name <controle>`; preserva o driver Cua virtual e o overlay WGC existentes. Nao substituir por cursor fisico nem duplicar executores. Readback de UIA positivo na janela Hermes do monitor 4 em 06/11/2026, sem injetar input. Clique/efeito runtime desse caminho permanece UNKNOWN ate uso autorizado e verificacao independente.

<!-- CENTRALDARK_ORACLE_REACQUIRE_ACTIVE_20261110 -->
## 10/11/2026 — Chat do Oráculo reaparece em outra janela

**INTENÇÃO do CHEFE:** quando um chat/aba fechar e reaparecer, o Hermes deve redescobrir a posição/identidade viva na operação atual, sem reutilizar PID, HWND, aba ou coordenada antigos. Não abrir segunda conversa nem criar novo watcher/serviço.

**Owner que já realiza a descoberta:** `.agents/skills/centraldark-operational-method/scripts/Hermes-Oracle-Return.ps1` (ChatGPT/Oracle). Ele encontra a janela por UIA/URL exata em `Find-HermesEmbeddedTarget` ou busca no navegador; a versão anterior falhava imediatamente se o alvo estivesse ausente ao começar a chamada. `Identify-CentralDarkMonitors.ps1` continua responsável pelos quatro monitores e pelas coordenadas atuais quando houver clique visual; não duplicar seu mapa.

**Delta aplicado e conferido na Casa e `main`:** parâmetro `-ReacquireSeconds` (padrão 10, intervalo aceito 0–30), que repete apenas a **descoberta read-only** da conversa a cada 450 ms, dentro de uma chamada existente, até reencontrar o URL esperado ou chegar ao limite. Depois de encontrar, o código revalida o campo e bloqueia envio quando alvo/rascunho muda. Múltiplas correspondências e alvos incorretos continuam bloqueados; não inventa URL nem faz login.

**Testes:** PowerShell AST sem erro; `git diff --check` sem erro. Em `Inspect` com URI fictícia e `TargetSurface=HermesEmbedded`, atraso 0 resultou `BLOCKED` em 643 ms, atraso 1 resultou `BLOCKED` em 1344 ms. Não houve clique nem envio; teste positivo de fechar/reabrir a conversa real continua **PENDENTE**. Blob do source readback na `main`: `1ef1e36edf2a24dc2114fbb8fc5d680af98fc513`, igual ao `git hash-object` no arquivo da Casa.

**Limite importante:** esta é uma procura repetida **somente durante uma chamada Hermes ativa**. Não garante vigilância permanente nem reinicia Goal parado. Na foto do CHEFE o Goal aparece pausado, com 18/20 versus 16/20 e `MCP_AUTH=BLOCKED`, `CASA_ACCESS=UNKNOWN/BLOCKED`; reautorizar/restaurar o próprio Goal é uma tarefa distinta. Não atribuir o fechamento da aba ao Hermes sem log que confirme.

**Próximo teste real autorizado:** durante um Goal ativo, fechar e reabrir a mesma aba/conversa em até 10 s, fazer `Inspect` com URL idêntica, exigir nova janela/PID/URL, e confirmar reencontro sem envio; então aplicar readback do Goal/Oráculo. A inspeção pode ser repetida ao iniciar cada nova ação enquanto a missão estiver ativa; nada deve monitorar janelas continuamente fora desse fluxo.
<!-- /CENTRALDARK_ORACLE_REACQUIRE_ACTIVE_20261110 -->

## Navegador administrativo

**Gatilho:** pedido para localizar, conferir ou alterar um recurso em EasyPanel, Cloudflare ou outro painel autenticado. Entrada: BOOT → LEIA-ME-IA → seção “Método único” da [Skill-Mãe](../SKILL.md). A [centraldark-ops](../Skills/centraldark-ops/SKILL.md#easypanel-promover-da-casa-para-a-contabo) mantém a receita de promoção, não a receita de navegador.

1. **Identificar o alvo.** Confirmar ambiente, conta/organização, domínio, janela, perfil, aba e página. Usar evidência atual; não copiar IDs nem posições de sessões anteriores. Separar o endereço do EasyPanel do domínio de um serviço.
2. **Escolher a rota.** Preferir o conector oficial quando ele cobre a operação. Para conferir a interface, usar a aba autorizada. Localizar o controle por função, nome acessível e contexto do formulário ou cartão. Se houver botões iguais, restringir ao recurso correto. Usar a automação visual autorizada só quando DOM e acessibilidade forem insuficientes; alvo ambíguo significa parar sem clicar.
3. **Executar e reler.** Inspecionar antes; preencher e conferir os campos; salvar uma vez se autorizado. Reler a mesma página/recurso, inclusive depois de recarregar quando seguro. Confirmar o efeito pelo conector ou runtime quando o resultado exigir prova independente. Paralelizar leituras de escopos independentes; serializar ações no mesmo alvo.
4. **Recuperar sem duplicar.** Em erro, timeout ou confirmação ausente, reler estado e atualizar referências dos controles antes de tentar de novo. Só repetir se a primeira ação não tiver produzido efeito e a autorização continuar válida. Se o resultado for incerto, não repetir. Aprovação negada, CAPTCHA, login ou confirmação humana seguem os controles da sessão; não trocar de ferramenta para contorná-los. Não guardar senhas, cookies ou tokens nos recibos.
5. **Registrar.** Anotar alvo, rota usada, controle, antes/depois, prova independente, limite e próximo passo. Provar reutilização por outro agente começando pelo BOOT sem fornecer o caminho da seção, registrando a revisão carregada e uma nova observação real. Um teste explícito numa branch não prova carregamento automático de todas as sessões.

### Opções de aprovação no cartão do Remote Desktop Commander (01/12/2026)

1. Na conversa autorizada, identifique o cartão do **Remote Desktop Commander** e confira a operação, os dados e o destino. Use **See details** se o resumo não for suficiente.
2. Localize a seta ao lado de **Allow once** (controle **Approval options**). Oriente o CHEFE a abrir o menu; abrir o menu não concede acesso. Não use **Esc** para fechar o menu: no cartão observado, era o atalho de **Deny**.
3. Para uma operação autorizada que exige várias chamadas na mesma conversa, oriente o CHEFE a selecionar a segunda opção, **Allow Remote Desktop Commander for this conversation**, após conferir o escopo. Para uma chamada isolada, a aprovação pontual continua suficiente. O CHEFE seleciona a opção: o agente nunca aprova a própria solicitação nem substitui a aprovação humana obrigatória.
4. Após a seleção pelo CHEFE, releia o estado do cartão e confirme o aceite ou o início da chamada autorizada antes de prosseguir. A intenção expressa do CHEFE autoriza executar a missão solicitada dentro do seu escopo; não repita a confirmação da missão. Nas chamadas seguintes da mesma conversa, reutilize a concessão efetiva enquanto estiver válida e cobrir a operação, sem pedir autorização redundante. Se a plataforma voltar a exigir aprovação humana, preserve o cartão para o CHEFE. Cartão ausente sem sinal positivo, recusa ou erro não prova concessão. Não contorne recusa, não reaproveite concessão de outro chat e não interprete a aprovação como autorização para novas operações ou novos destinos.

**Prova de UI:** o controle mudou de recolhido para expandido e mostrou as duas opções. Abrir o menu não concedeu acesso. Em etapa separada, por ordem explícita do CHEFE, foi selecionada **Allow Remote Desktop Commander for this conversation**. O cartão saiu da espera e o chat retomou a execução. A SOL relatou remoção do arquivo criado para o teste e confirmou sua ausência. Isso comprova a operação relatada após a aprovação nesta conversa, não persistência entre chats, acesso administrativo irrestrito ou ausência de outros controles.

**GitHub — mesmo procedimento, prova separada.** Se o cartão for do conector GitHub, confira a operação proposta, o repositório e, quando aplicável, a branch ou o PR. Abra as opções de aprovação sem conceder acesso. Se a interface oferecer aprovação para a conversa, só a selecione com autorização aplicável a esse conector e a esse escopo. A aprovação do conector não autoriza outras escritas, merge ou deploy, nem substitui as proteções do repositório. A mesma receita se aplica aos dois conectores; o menu e a concessão foram observados no Remote Desktop Commander. A variante GitHub aguarda um cartão real; não provoque uma operação só para exibi-lo.

**Exemplo provado, EasyPanel:** abrir o projeto `centraldark` e o serviço `mcp`; em **Fonte**, ler de volta o Compose salvo; em **Domínios**, conferir o domínio do serviço de forma explícita. Salvar o Compose não foi implantar. O EasyPanel gerou um domínio automaticamente; a remoção ficou bloqueada, sem tentativa por outra rota e sem iniciar a segunda instância.

**Exemplo provado, Cloudflare:** consultar o aplicativo Cloudflare Access pelo conector oficial e verificar, no navegador, o comportamento do endereço do EasyPanel. Um redirecionamento para login confirma o desafio do Cloudflare Access, não a autorização da conta; chegar ao EasyPanel numa sessão autenticada prova o acesso daquela sessão. Não confundir DNS, política do Cloudflare Access e disponibilidade do serviço.

## ROV — mapa persistente de controles do Desktop (29/11/2026)

**Owner:** este mapa de rotas da Skill Mãe, com [registro Gênesis estruturado](../catalogo/comprovacoes/centraldark-desktop-controls-20261129.json). Recuperar por ID semântico, rótulo, área, owner/função ou fingerprint. A autorização, sessão, disponibilidade, identidade, estado e revisão devem ser compatíveis para replay. Reusar controle identificado sem varredura integral; remapear somente controle e dependências causais quando houver drift. Salvar no mesmo formato todos os controles relevantes encontrados, inclusive desabilitados e condicionais, sem acionar indiscriminadamente.

**Caso comprovado:** abrir Hermes pelo cabeçalho e menu Assistentes e ideias. `apps/desktop/src/app/native-os/NativeShell.tsx` no [commit do PR 5ba7f556](https://github.com/ServerVpss/CentralDark/commit/5ba7f556df08bb0d9efa7cfc4c78a9280c4611a4) reutiliza `sectionDestination` e `navigate("hermes")`, em vez de `cd:hermes`. Retornar via `button[aria-label="CENTRALDARK AGENTE"]`; localizar Abrir CENTRALDARK · OS em `.bridge-hero-controls` ou menuitem Hermes em Assistentes e ideias por role/nome; exigir correspondência única. Esperado: `.cdos-hermes-page`, hash `#/`, flyout fechado, mesmo target; Metas mantém NativePage. [Receipt histórico](https://github.com/ServerVpss/CentralDark/pull/2172#issuecomment-7261037218) e `hermes-route-parity-20261129.json`, SHA-256 `24df39de803e0e4e17f32077cb986eee803bb9af4430ad77194e9060356abc85`.

**Mapa recuperado:** 30 controles visíveis da auditoria SVG, 2 subitens testados e 1 condicional apenas localizado no código. Consultar `observacoes[]` para ID, label, função, estado e prova. Atualizar no cabeçalho chama `refresh() → api.getStatus` (saúde Bridge, não software); Clientes e planos e Dispositivos e atendimento estavam sem handler; pareamento, saída e suporte exigem autorização própria. Não inventar função nem acionar bloqueados. Referência do PR #2172, não MAIN implantada; prova histórica DEV, não cobertura global ou estado atual.

**Edição veloz reproduzível:** reproduzir diferença material, verificar blob, editar âncora única, preservar alterações alheias, reusar HMR se aplicável, testar os dois acessos e adjacência causal (Metas), publicar no PR com base esperada e conferir blob/ref/readback. Recuperar [Live Editing Fabric](../Skills/centraldark-live-editing-fabric/SKILL.md) e [AUTO-MELHORIA-COM-PROVA](AUTO-MELHORIA-COM-PROVA.md). Não afirmar loader atualizado só porque a MAIN contém arquivo.

**Aprendizado de execução:** quando `Get-FileHash` não estiver disponível, reusar receita SHA256 .NET por stream existente na Skill Mãe (01/11). O fallback conferiu o hash do receipt de navegação e permitiu registrar/faxinar sem nova instalação. Reusar por capability; não repetir falha conhecida nem alegar ganho de latência sem medida.

## Windows Terminal — TUI do Hermes da Casa

**Identifique o hospedeiro, não o processo filho.** Resolva ao vivo a janela de `WindowsTerminal.exe` e confirme a aba `CentralDark - Hermes TUI` e selecione somente o corpo visível da aba (UI Automation, `TextPattern`, mesmo PID do hospedeiro). Nesta versão do Windows Terminal, o corpo é `TermControl`; o cabeçalho `TextBlock` / `HeaderTextBlock` pode ter o mesmo nome e também oferecer `TextPattern`. Não escolha o primeiro resultado. Se o seletor conhecido não retornar um único corpo, revalide atributos semânticos equivalentes ou pare sem enviar. Verifique sessão, monitor, geometria e prompt; não reutilize PID, HWND ou coordenadas históricas. `TextPattern` é leitura, não autorização de entrada.

**Separe prova de presença de capacidade de ação.** Se a rota de leitura vê a janela, mas Computer Use não a lista ou não a seleciona, classifique `PRESENTE / ROTA VISUAL BLOQUEADA`. Não declare o Hermes indisponível, não tente colar em outro terminal e não reenvie sob incerteza. Se o alvo estiver ambíguo, ocupado ou com rascunho, pare antes de enviar. Somente com alvo único selecionável, sessão certa, prompt livre, DELTA ainda não enviado e autorização aplicável, cole uma vez e confirme aceite no mesmo histórico. Sem aceite verificável, preserve o rascunho e registre o estado; não repita a ação.

**Contraprova Casa, 02/12/2026:** Desktop Commander em leitura encontrou a aba e o prompt pronto no monitor esquerdo, enquanto Computer Use listou a janela de controle Windows Sandbox, mas não listou a TUI. A tentativa anterior de selecionar o identificador confirmado retornou `window id … was not found`. Os dois shells de diagnóstico estavam na mesma sessão numérica do Windows, mas só o shell do Commander viu a janela principal do Windows Terminal. Isso descarta uma diferença entre os IDs de sessão dos dois shells para esta amostra; não identifica a política ou o contexto da área de trabalho usado por Computer Use. Prova e falha no [Diário Casa, PR #2210](https://github.com/ServerVpss/CentralDark/pull/2210#issuecomment-7338032259). Registro do comportamento corrigido não é correção do seletor. `FIXED_POINT` exige selecionar o alvo correto em rota suportada, preservar rascunho, confirmar envio único e reler o aceite.

**Contraprova de seleção no Windows (02/12/2026):** nome visível + `TextPattern` → 2 controles; filtro do corpo → 1; título inválido → 0. Não usar monitor, geometria ou retorno de leitura como prova de foco ou capacidade de envio. Consulte o [recibo no Diário Casa](https://github.com/ServerVpss/CentralDark/pull/2210#issuecomment-7338600347). Causa da exclusão em Computer Use e envio com aceite permanecem pendentes; sem ganho de velocidade comprovado.

**Recuperação com prova de capacidade (02/12/2026):** registe separadamente (1) sessão/processo vivo, (2) janela selecionável no cliente de Computer Use, (3) autorização e capacidade de entrada para a ação específica e (4) efeito com readback. `authorization host: unavailable` no Cua local não explica, por si só, uma falha no Computer Use do Dot. Um diagnóstico de janela ou uma execução histórica não autorizam repetir entrada em terminal pela interface. Preserve a sessão e os artefatos; retome pela rota suportada já existente somente diante de mudança verificável de seleção, capacidade ou autorização. Sem ação admitida, não há ACK. [Contraprova da Casa](https://github.com/ServerVpss/CentralDark/pull/2210#issuecomment-7353374213).


<!-- CENTRALDARK_SEGREDO_HANDOFF_10R_CRYSTAL_20261208 -->
## Receita executavel — cristalizacao cumulativa do handoff visual (08/12/2026)

**Owner:** [Segredo Agente Remoto](../Skills/segredo-agente-remoto/SKILL.md), secao 5; [recibo consolidado](../Skills/segredo-agente-remoto/references/owners-e-recibo.md). Reutilizar as ferramentas e controles existentes, uma operacao autorizada por vez. A receita abaixo orquestra chamadas existentes; nao e um novo script de transporte nem autorizacao para monitoramento autonomo.

| Fase | Chamada/acao no owner existente | Pos-condicao |
| --- | --- | --- |
| Recuperar | Ler checklist/receipt do GOAL e ultimo verde; recuperar fingerprint vivo (PID, HWND, monitor, controle, retangulo e identidade da conversa) | Mesmo escopo/ROUND_ID novo autorizado; nenhum envio anterior incerto |
| Resolver | Reusar fingerprint valido; somente se necessario, `Identify-CentralDarkMonitors.ps1 -Target <monitor designado> -ListWindows`, confirmar chat real por UIA/observacao autorizada | Alvo unico e pertencente ao papel designado; lista vazia isolada nao comprova ausencia |
| Focar | `AutomationElement.FromHandle(HWND)`; `FindAll(Descendants, AndCondition(ControlTypeProperty=Edit, NameProperty=<rotulo vivo>))` e filtro exato do botao; `editor.SetFocus()` quando necessario | Compositor real, campo livre; `WindowFromPoint + GetAncestor(GA_ROOT)` e UIA concordam |
| Sinalizar | `Test-State.ps1 -State working -WindowPid <PID> -WindowHwnd <HWND>`; owner `blink_cursor.py::call`: `start_session`, `set_agent_cursor_enabled(enabled=true)`, `move_cursor(scope=window,x/y=ancora viva)` | Halo e cursor no mesmo destino; writer proprio; agrupar chamadas do mesmo owner quando suportado |
| Escrever/enviar | Revalidar guarda essencial, `ValuePattern.SetValue(texto autorizado)`; readback exato + Enviar habilitado; `InvokePattern.Invoke()` uma vez | Texto comprovado, SEND_ONCE e readback de entrega correlacionado; nao repetir sob incerteza |
| Encerrar | `set_agent_cursor_enabled(enabled=false)`, `end_session`; Halo completed somente com prova aplicavel e `Test-State.ps1 -State idle` somente do proprio evento, conferir cleanup | Sessao propria encerrada; nenhum writer alheio sobrescrito |
| Continuar | Registrar medidas e provas no checklist unico; ler NEXT_CURSOR; executar etapa independente autorizada ou retomar handoff dependente apos recibo no turno disponivel | Sem nova ordem humana redundante; encerra em limite finito ou fronteira real |

**FAST_FILTER:** usar o filtro nativo do controle necessario e polling nominal de 50 ms (`Start-Sleep -Milliseconds 50` entre leituras de guarda/readback quando ainda nao satisfeitos). Cronometrar com `[Diagnostics.Stopwatch]::StartNew()` e registrar timestamps das leituras, reconhecimento/foco, Halo, Cua, digitação, envio, confirmação, cleanup, espera e total. Em cada iteracao, ler somente a guarda/pos-condicao pertinente; nao enumerar toda a arvore por ritual. Revalidar identidade, foco/ancora e estado material antes de mutar. Se geracao estiver ativa, nao interromper nem sobrepor rascunho; aguardar disponibilidade dentro do turno permitido ou registrar cursor. Um timeout de entrega nao autoriza retry. Nao usar UIA/RDC para contornar restricao de plataforma. Sem permissao, ambiguidade real ou rascunho, registrar BLOCKED_WITH_CURSOR preservando as etapas aprovadas.

**Teste reproduzivel:** comparar baseline e novo parametro no mesmo escopo com IDs distintos, uma amostra por round; reduzir intervalo gradualmente sem redesenhar a receita. Registre o nominal e `intervalo = timestamp[i] - timestamp[i-1]`, contagem, media/min/max, tempos por fase e espera. O ensaio local de reconhecimento e sem envio e deve ser rotulado como tal; nao simular PING/PONG nem inferir autonomia continua. Caso negativo: fingerprint invalido, campo ocupado, duplicidade ou acesso bloqueado => sem envio; se entrega incerta => sem reenvio. A evidencia e as limitacoes das dez rodadas estao no recibo acima. O melhor tempo observado nao e garantia; Cua/cleanup dominam o custo e melhoria futura depende de nova intencao.
<!-- /CENTRALDARK_SEGREDO_HANDOFF_10R_CRYSTAL_20261208 -->
