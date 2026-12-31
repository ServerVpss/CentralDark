# CentralDark · Sala de Controle — plugin independente

Hermes oficial permanece intocado. `npm ci --legacy-peer-deps --ignore-scripts` e `npm run build` criam `package/desktop/plugin.js` com dependências próprias encapsuladas; React e SDK são os singletons fornecidos pelo host. CSS é registrado e removido com o plugin. O backend read-only chama o handler de telemetria nativo, sob a autorização normal do plugin. O pacote pode ser instalado no diretório nativo `$HERMES_HOME/plugins/centraldark-visual/`; não há necessidade de editar fontes do Hermes, recompilar seu Webapp para atualizar o plugin ou abrir porta.

Os seis grupos usam rotas e menu nativos do SDK. O ROV é uma contribuição independente da Biblioteca original. O mascote nativo permanece independente.

## Prova e limites

Base oficial: `4596b6bd3a1c8cf4a8da0d7a66d4fb112394d178`. Pacote de instalação: `CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/package/`. O instalador nativo reconhece as duas metades. O único switch no Market alterna a interface; o backend não registra ferramentas nem hooks. O botão de configurações preserva o Ragnarok e a desativação elimina o CSS. Build: Node 26.15.1 + esbuild 0.28.2, `npm ci --legacy-peer-deps --ignore-scripts`, `npm run build`. Depois de salvar a extensão, usar **Reload desktop plugins** no Market/paleta em Webapp; sem rebuild da base nem reinício do motor. A recarga automática no browser não está comprovada. Os grupos mantêm páginas nativas como fallback; a Casca ativa fornece seus próprios flyouts.

SHA256 plugin.js: `7833f2cb2e478b230989d6b9d71dd9511471e52b2b4d256f43f922f3b478fbbd`.

## Implantacao comprovada

CHEFE aprovou a base oficial e os menus do SDK. O pacote foi instalado no HERMES_HOME da VPS, e o Obsidian autenticado renderizou os seis grupos, Sala de Controle e Revisao Noturna. OFF/ON preservou a barra original e restaurou a Casca. A paleta Reload desktop plugins mostrou a mudanca real no ensaio; recarga automatica nao ocorreu. A producao utiliza build oficial estatico, sem Vite HMR. Rastro: `CentralDark-Core/apps/modulos/checkpoint/HERMES-CORE.md`.

## Paridade visual Portal e idioma independente (VPS, 30/12/2026)

Casca usa a contribuicao oficial sidebarNav.prefs (Conversas e Agentes sao fixos no Portal), e CSS removido no dispose para olho dourado, identidade, espaco, contraste e destaque. A barra e seus eventos continuam nativos. O locale pt-br fica no plugin independente CentralDark-Core/configs/hermes-desktop-plugins/locale-pt-br/plugin.js, instalado em $HERMES_HOME/desktop-plugins/locale-pt-br/plugin.js, com 7.645 chaves de base. A Casca conserva apenas sobreposicao de marca. A ordem efetiva de sobreposicoes e nativa; a identidade visivel da barra depende apenas do CSS da Casca. Com Casca OFF no Market, Hermes original e idioma portugues permanecem; ON restaura o olho e os botoes. Recarga via comando nativo Reload desktop plugins, sem reinicio, Webapp estatico preservado.

Bundle em VPS: 67894a75cb00ba01afb96832b370dca667f3a281bdbda1803eedc4c5c3af9ab1. Locale: 17eae9b75ce2c57206d500f6a849a185383de19260305df24af35871e7eeeb96. Mudancas locais aguardam aprovacao de publicacao e reconciliacao com a MAIN atual.

Revisao visual 30/12, 18h31 Bahia: ACOMPANHAMENTO, identidade do rodape, icones de 19px, truncamento elegante e hover de 180ms respeitando movimento reduzido. Validado no Obsidian por recarga e OFF/ON; os seis grupos continuam acessiveis por rolagem nativa. Na primeira revisão os atalhos e as rolagens nativas permaneceram; a segunda revisão abaixo preserva os controles e acrescenta o acabamento da Casa.

### Paridade da barra e menus (30/12, 18h44 Bahia)

Casca ativa usa rolagem lateral unica na barra expandida, header/rodape sticky, 18 SVGs Lucide 0.577.0 derivados dos mesmos icons da Casa (licenca ISC incorporada), ordem visual Jarvis/CentralDark no topo com reading-flow flex-visual quando suportado (Chrome 137+; fallback ordem SDK), e os seis flyouts proprios por contribuicao permanente titleBar.left. Eventos ficam restritos aos seis botoes das rotas da Casca; navegacao usa host.navigate e rotas nativas registradas. Disposer remove estilo, escutas e atributos proprios; modo compacto cai nas paginas existentes. Tokens do titulo Jarvis recuperados do Design System original. Teste Obsidian: rolagem unica do topo ao fim, recolher/reabrir, Tab Jarvis > CentralDark > Conversas, seis menus visiveis, Geral e Revisao Noturna abriram, Escape devolveu foco. OFF voltou logo/ordem/icone originais e portugues permaneceu. ON voltou tudo; sem reinicio do Hermes.

### Chrome lateral responsivo (30/12/2026)

Casca: puxador vertical nativo com area de 12px e linha 2x34px, rolagem unica independente, header recolher/expandir e lupa no fim com comando de busca nativo; icones 19px, acoes 32px, hover/press 180ms (1.12/.96), reduced-motion, textos responsivos e quebra em duas linhas. Sino e engrenagem nativos lado a lado. Larguras oficiais 200–240px e recolhida 80px; Casa anterior 160–420px/56px, sem ampliar o SDK nem alterar o motor. Testes reais Obsidian: 200/220/240px, arraste nos dois sentidos, modo 80px, lupa abre paleta, sino e configuracoes abrem acoes reais, OFF retorna barra nativa e PT-BR permanece; ON retorna Casca e Jarvis. Build/verify PASS. Duracao de 180ms e token CSS, nao medicao de FPS ou latencia. Gateway ativo, sem restart. Aguardando aceite e publicacao.

### Busca nativa unica (30/12/2026)

Lupa de cima, lupa lateral e Ctrl+K abrem a mesma CommandPalette oficial. Plugin registra 44 destinos existentes pela PALETTE_AREA e host.navigate, sem alterar motor. Removido modal de busca paralelo ReferenceTopTools e interceptacao de Ctrl+K; pesquisa local dentro de setores permanece. Teste real: busca superior abriu Revisao Noturna, lateral abriu Visao geral, Ctrl+K abre a mesma paleta; OFF removeu comando Revisao noturna e preservou a busca original; ON restaurou comando e abriu pagina. Build e verify.mjs PASS, sem reinicio, commit pendente.

### Componentes animados (30/12 20h10 Bahia)
Logo superior reutiliza CentralDarkEye animado da Sala de Controle, com pausa nativa e sem interceptar o controle oficial. O icone de severidade das notificacoes nativas recebe pulso discreto de 2,6 s; respeita movimento reduzido e pausa do renderer. OFF remove a montagem e a folha visual, sem alterar alerta, acoes, dados, traducoes ou motor.

### Revisao integral dos glifos da barra (30/12 20h42 Bahia)
Comparacao visual com a Casa (barra 317px) e VPS (240px). Reutilizados componentes SVG Lucide React exatos de SimplifiedGlobalNav da Casa: 18 destinos incluindo os seis grupos, CentralDarkEye animado no agente, PainelLeftClose, selo da Biblioteca com ponto decorativo e ChevronRight, Bell e Settings, marca nativa da Casca no rodape. Notificacoes (inbox), Kanban e indicadores reais permanecem nativos onde nao ha substituicao propria. Sete entradas do flyout antes sem mapeamento especifico agora usam o icone de referencia; preservadas rotas/handlers e os acessos nativos. Elementos decorativos removidos no dispose, sem mascaras aproximadas nem dependencias novas. Build/verify PASS; recarga no Obsidian, scroll topo/fim, submenu Criar e montar, recolher 80px/expandir 240px, OFF restaurou Hermes original e ON restaurou Casca; PID 583962 e /health OK. Diferenca de faixa de largura oficial permanece e exige aceite visual; nao afirmar pixel-identidade ou medicao FPS. Sem commit.

### Sino no rodape (30/12 21h Bahia)
Conforme marcacao visual do CHEFE, o botao existente do sino foi movido para o canto superior direito, ao lado da marca CentralDark; engrenagem permanece abaixo. CSS da Casca somente, preservando badge, acoes nativas e modo recolhido. Build/verify PASS e posicao confirmada no Obsidian apos recarga. Sem restart ou commit.

### Cabecalho e versao nativa (30/12 21h Bahia)
Retirada a aparencia de card sobreposto no cabecalho: fundo continuo da barra, sem borda arredondada, preservando cobertura da rolagem e alinhamento. Versao no fim da barra usa window.hermesDesktop.getVersion() passivo, que no Webapp consulta /api/health pelo bridge oficial; Obsidian mostrou vgit.4596b6b, igual aos pills nativos cliente/backend. PortalUpdateRow original preservado e condicional ao sinal upstream. A janela nativa de atualizacao confirmou que Webapp browser-hosted nao oferece atualizacao local: orienta hermes update no servidor. Nao inventar disponibilidade, nem copiar versao da Casa. Nenhuma atualizacao iniciada. Build/verify PASS, recarga visual confirmada, sem restart/commit.

### Jarvis e transicao de largura (30/12 21h Bahia)
Botao Segredo Agente/Jarvis usa PenSquare original sem animacao continua, hover/press 180ms, texto em uma linha nos 240px e quebra quando realmente estreito. Na pre-visualizacao de recolhimento abaixo de 160px do Hermes, removido preenchimento azul do outline, mantida linha dourada discreta, ocultados textos/chevrons temporariamente para evitar cortes, rodape reencaixado; aviso visual Solte para recolher. Sem alterar limites, handlers ou snap oficiais. Build/verify PASS, recarga nativa, texto Jarvis em uma linha, arraste 240 para 80 e volta a aproximadamente 238 confirmados. Captura intermediaria pisada do arraste nao capturada pelo CUA; verificar com CHEFE. Sem restart ou commit.

### Mapa integral da barra Casa e VPS, 30/12 21h Bahia
Referencias lidas na Casa: `F:/CentralDark/apps/desktop/src/app/chat/sidebar/simplified-global-nav.tsx`, `F:/CentralDark/apps/desktop/src/plugins/centraldark-visual/native-sidebar.css`, `F:/CentralDark/apps/desktop/src/store/global-nav.ts`. Casa real fechada 56 CSS px (AX); tela aberta anterior 317px; min/max 160/420, default218. VPS oficial `apps/desktop/src/store/global-nav.ts` 80px fechada, 200-240 aberta, default200; ambos snap fechar<160, abrir>120, rubber max16/slack40. Manter estes valores oficiais na VPS, sem patch do core. Puxador original 12px de hitbox, seam 2x34, centrado na borda, branco em repouso e ouro em hover/foco/arraste; cursor col-resize; rolagem fina #57575a separada. Header marca 38x38, olho 25, texto 17/9, toggle 19, compacto hitbox40x40, crossfade 150ms, hover 180ms. Icones 19, texto normal 13, stroke 1.75 ou 2 conforme mapa Lucide, rows42 (prominente44 aberto/40 fechado; acompanhamento39 fechado), gap2, raio9. Hover escala1.12 e press .96, 180ms; reduced-motion. Flyout 232 largura, max350/viewport, padding8, radius10, icones18, item39, slide -4px/180ms, foco/Escape. Casa fechada sem texto/cabecalhos/divisor, logo e controls separados do scroller; footer logo38 + sino/engrenagem 30x32, update somente com sinal, # na faixa version50. Ordem Casa: Jarvis, CentralDark Agente, Conversas, Agentes, Conexoes, Hermes Market, Rotinas, Notificacoes; Acompanhamento: Visao geral, Comparar, Registros, O que falta; Biblioteca; Comecar aqui, Acompanhar, Criar e montar, Forja, Assistentes e ideias, Mensagens e arquivos; Buscar; rodape. VPS mantem ROV Livraria e Kanban extra, sem excluir destinos. Update Webapp nativo manual, nao inventar disponibilidade. Diferencas corrigidas na Casca: logo troca para PanelLeftOpen ao hover/foco quando recolhida, footer logo/sino/gear e #, gap compacto e divisor oculto, seis flyouts tambem abrem recolhidos em viewport >=640, fallback mobile nativo; puxador hitbox centrada. Teste real apos recarga: barra fechada, hover logo mostrou expandir, rolagem ate Busca, clique Assistentes e ideias abriu sete destinos e Escape fechou, arraste esquerda->direita e volta 80->aprox239->80. Casa referencia restaurada fechada. Build/verify PASS, sem reiniciar ou alterar motor. Ainda nao identidade pixel a pixel porque larguras oficiais e novos destinos diferem; sem medicao FPS. Sem commit.

### Modo Canvas do Jarvis — prévia visual

Na rota existente /centraldark-jarvis, o botão Canvas alterna a conversa normal e a prévia React Flow. O título diminui e se desloca sob o cabeçalho; o orbe e o compositor permanecem na tela. Os três nós representam somente a prévia, sem iniciar terminal ou delegação. A implementação e o CSS estão no plugin, sem modificar o motor ou permissões. O transporte do chat JARVIS pelo SDK/Gateway foi conectado e comprovado na etapa seguinte; os demais nós e PTYs permanecem em prévia.

### JARVIS — conexão real ao Bot Chat existente

A Casca resolve o perfil JARVIS na conexão atual e consulta o título canônico Bot Chat pelo SDK, sem criar nova conversa. Usa session.resume, session.transcript e prompt.submit com ID único de submissão, preservando as permissões e o modelo do Hermes. Em envio incerto, não repete automaticamente. O nó JARVIS mostra a resposta do chat real; SOL e HERMES continuam prévia visual, sem PTY. Prova real: uma mensagem de teste e uma resposta CONEXÃO CANVAS OK no mesmo histórico, confirmada na interface e no SQLite por leitura. Build, verify e 11 verificações focais passaram. Sem restart ou commit.

### Canvas — Rede nativa e pulsos de comunicação

JARVIS, SOL e HERMES usam os três Bot Chats existentes do mesmo Gateway. Os cabos React Flow simulam a topologia visual, mas os estados são alimentados pelos recibos oficiais: bot_delivery.list, histórico tipado de entrada e process_complete com delivery_id confirmado. A ida dourada e retorno verde têm pulso direcional apenas em eventos novos; falha é vermelha, ausência de recibo fica sem confirmação. O período de 10 minutos é explícito. O teste real resultou em 3/3 conectados, 2 idas e 2 retornos de transporte confirmados, HERMES OK. O primeiro retorno da SOL ao JARVIS comunicou pendência, portanto não prova que já recebeu o resultado final do HERMES. O retorno visual foi corrigido e confirmado na recarga com os próprios recibos, sem redisparo. Pulsos reversos ao vivo e arrasto físico aguardam observação. Sem novo servidor, PTY ou mudança de permissões. Sem commit.

### Canvas — agentes dinâmicos e cinco especialistas OpenBot (30/12 23h Bahia)

A rede descobre os perfis reais pelo SDK do Gateway atual, com sessão existente; não cria diálogos ao desenhar os nós. Os controles de cada janela permitem minimizar, restaurar, expandir para leitura integral e arrastar a alça inferior para redimensionar. O seletor Localizar agente e o enquadramento geral mantêm o Canvas navegável. Importados exclusivamente Ian, Dex, Greg, Geoff e Forja por perfis nativos; os três existentes permanecem. Cinco skills Markdown habilitadas nos donos e idênticas ao ZIP. O teste único JARVIS→SOL→cinco especialistas confirmou 8/8 conectados, seis idas e seis retornos, callback 5/5; resize real e leitura completa conferidos no Obsidian. Sem PTY, novas portas, permissões, credenciais copiadas, alteração do motor ou commit. Registro no checkpoint HERMES-CORE, delta CASCA-CANVAS-AGENTES-DINAMICOS.

### Canvas de Inteligência Coletiva — área central e roteiro de aceite (31/12 00h34 Bahia)

Área central ampliada somente no modo Canvas, medição visual aproximada 1129×397 → 1408×638 px no Obsidian 1920×992, sidebar 239 px antes/depois. Chat embaixo, orbe ao lado; modo normal intacto. Não reproduzir agentes, finanças ou números ilustrativos da imagem. CSS e bundle persistidos na VPS, build/verify e 8/8 sessões confirmados; sem commit.

**Critérios do CHEFE — continuidade no mesmo Canvas:** UI01 pan/zoom; UI02 arrasto sem perder sessão; UI03 resize bordas/cantos; UI04 minimizar; UI05 maximizar/ler; UI06 restaurar tamanho e posição; UI07 clique esquerdo/foco; UI08 menus direito em nó, Canvas e cabo; UI09 toolbar contextual; UI10 localizar perfil; UI11 identidade e sidebar preservadas. CO01 PTY nativo quando autorizado (atualmente Bot Chat real, leitura dos especialistas; não fingir shell); CO02 sessão preservada; CO03 descoberta automática; CO04 delegação real; CO05 comunicação correlacionada; CO06 retorno correspondente; CO07 estados reais distinguindo disponível, delegando, executando, dependências, intervenção, concluído, falha, cancelado, desconectado e desconhecido; CO08 cinco técnicos equivalentes sem duplicar; CO09 reconexão; CO10 geometria e viewport persistidos; CO11 liga/desliga plugin. AN01 cabo acompanha movimento; AN02/03 pulso ida/volta de evento real; AN04 falha real; AN05 inativo sem animação operacional; AN06 transições; AN07 movimento reduzido; AN08 medir desempenho com equipe real. Já comprovados: 8 perfis e seis idas/retornos, descoberta incremental, leitura, minimizar/restaurar e alça inferior, enquadramento geral. Os restantes não estão marcados como concluídos. Evitar que drag, foco ou ligação visual dispare execução; nenhum comando automático via conexão desenhada; ações de pausa/encerramento exigem contrato nativo e autorização. Layout/menu são apenas apresentação. Priorizar persistência e ferramentas contextuais antes de novos efeitos.

Referências consultadas em 31/12: [OmniGet Canvas](https://getomniget.com/docs/canvas), [orquestração](https://getomniget.com/docs/canvas-orchestration) e [configurações](https://getomniget.com/docs/canvas-settings): estilos Curve, Rope, Circuit; referência conceitual, repositório [GPL-3.0](https://github.com/tonhowtf/omniget), não copiar código. [TermCanvas guia](https://github.com/blueberrycongee/termcanvas/blob/main/docs/user-guide.md) minimiza sem parar sessão e separa menus por contexto; [MIT, arquivado em 08/12/2026](https://github.com/blueberrycongee/termcanvas), não importar aplicativo. [Podium](https://github.com/abrahao-dev/podium-app) usa React Flow, xterm, Tauri/portable-pty, MIT; somente referência espacial, não adotar envio automático stdin. React Flow 12.12.1 instalado; [NodeResizer](https://reactflow.dev/api-reference/components/node-resizer), [NodeToolbar](https://reactflow.dev/api-reference/components/node-toolbar), [context menu](https://reactflow.dev/examples/interaction/context-menu), [custom edges](https://reactflow.dev/examples/edges/custom-edges), [animateMotion](https://reactflow.dev/examples/edges/animating-edges) e [licença MIT](https://github.com/xyflow/xyflow); preservar atribuição. [xterm.js FitAddon](https://xtermjs.org/docs/guides/using-addons/) e [MIT](https://github.com/xtermjs/xterm.js) para futura integração nativa PTY se o SDK expuser contrato adequado; não criar servidor, nova porta, nova sessão só para preencher visual. Context7 @xyflow/react 12.12.1 consultado. D3 Force/Starmap, motion, rope/dashoffset só após mapear método existente e correlação com eventos; sem medir FPS inventado.

### Canvas — geometria persistente e alças (31/12)

Persistência pelo ctx.storage isolada por conexão, somente geometria e viewport. 10/10 testes focais, build/verify e quatro bundles iguais. Resize real em bordas/cantos, leitura por duplo clique, minimizar/restaurar e OFF/ON com recuperação da mesma geometria no Obsidian; 8/8 sessões. Cold boot e arrasto controlado pelo cabeçalho ainda pendentes. Sem commit.

### Canvas — menus nativos (31/12)

NodeToolbar e menus direito em agente, cabo e área, foco, perfil nativo, fixar posição, minimizar/restaurar e abertura de Bot Chat existente. Confirmados no Obsidian os três menus, Esc e abertura do Bot Chat Ian; retorno 8/8 com geometria preservada. 10/10 layout, 3/3 pin e build/verify. Gateway não informa modelo/provedor de alguns perfis; não inventar. Sem envio, nova sessão, alteração do motor/sidebar ou commit.

### Canvas — rede histórica e atividade real (31/12)

A janela móvel de dez minutos usa recibos únicos e expira eventos antigos. Oito sessões conectadas e sete ligações históricas comprovadas no Obsidian; traço cinza sem pulso, estado de entrega separado da conexão. 16 verificações de projeção e 10 de layout, build/verify. O estado disponível significa sem entrega ativa observada, não ausência de qualquer missão externa. Sem envio e sem commit. Traçados que se sobrepõem serão refinados no próximo delta.

### Canvas — curvas e tomadas (31/12)

Arcos superiores distintos para ligações longas e portas superiores/inferiores em diferentes posições, sem mover as caixas. 8/8 routing, 16/16 atividade e 10/10 layout, build/verify. Obsidian: oito sessões, sete cabos; deslocamento pelo teclado acompanha o cabo, fixar/soltar verificado, posição original restaurada. Arrasto físico pelo cabeçalho ainda não comprovado nesta rodada. Sem envio, alteração da sidebar ou motor e sem commit.

### Canvas — Rope Physics (31/12)

Efeito de barbante próprio, Verlet de 16 segmentos, restrição de distância, folga e amortecimento. Pontas presas às tomadas, rota aprovada como posição de repouso. RAF só durante movimento, até 680 ms, cancela em ocultação, desmontagem e movimento reduzido. Histórico sem pulso de mensagem fictício. Referências conceituais: [OmniGet Rope](https://getomniget.com/docs/canvas-settings), [Patchbay.js](https://github.com/HelgeSverre/patchbay-js), [pullcord](https://github.com/mortspace/pullcord), [React Flow custom edges](https://reactflow.dev/learn/customization/custom-edges). 14/14 rope, 8/8 routing, 16/16 activity, 10/10 layout e build/verify. Visual Obsidian 8/8, Shift+Down/Up confirmaram ponta acompanhando Forja; sensação de fluidez e arrasto físico pendentes. Sem dependência nova, envio, alteração motor/sidebar ou commit.

### Canvas — detalhes nativos (candidato)

Perfil, modelo configurado e modelo ativo separados por SDK; skills habilitadas pelo perfil. Processos apenas de Bot Chat com runtime identificado pelo session_key exato e perfil, saída nativa limitada e somente leitura. Sem criar PTY de usuário nem executar comandos. Build/verify e 48 testes focais anteriores aprovados, bundle em disco; recarga e prova visual adiadas para preservar disposição que CHEFE está testando. Sem commit.

### Canvas — detalhes nativos comprovados (31/12)

Recarga Market preservou a disposição do CHEFE e oito sessões. Na SOL, perfil hermes-casa, modelo efetivo/configurado gpt-6.1-sol-900k, provedor openai-codex, 45 skills e runtime idle observados. Lista de dois processos nativos encerrados com saída 0; expansão real exibiu comando e trecho de saída. Nenhuma execução nova ou acesso além da sessão. Processo ativo ao vivo ainda pendente de contraprova. Sem commit.

### Canvas — cabos manuais persistentes (31/12)

O mesmo ctx.storage mantém somente origem/destino e portas válidas, isolado por conexão; histórico operacional nunca é armazenado como cabo manual. 14 testes manuais, 48 anteriores, build/verify. Obsidian: arrasto real Jarvis→Hermes, cabo visual sem evento, OFF/ON preservou; remoção visual e novo OFF/ON comprovaram ausência. Oito agentes e sete cabos históricos preservados, zero mensagens. Sem commit.

### Canvas — navegação e enquadramento (31/12)

Zoom mínimo 8%, percentual e controles PT-BR. F enquadrou as oito caixas em 12% sem alterar posição; Ctrl+A selecionou oito, Esc limpou; botão menos chegou a 8% e enquadramento voltou a 12%. 67 testes focais, build/verify. Gestos Ctrl+roda, Espaço e Shift seguem props oficiais; prova física ainda pendente. Sem commit.

### Canvas — visão geral legível (31/12)

Nomes dos oito agentes legíveis a 12% com a hierarquia do CHEFE preservada. Foco SOL a 105% mostrou comando/resposta real; F voltou a 12%, Ctrl+A selecionou oito e Esc limpou. Sem envio ou mudança de motor/sidebar. Build/verify e 67 testes focais anteriores aprovados. Quatro bundles idênticos. Sem commit.

### Canvas — ida e volta reais (31/12)

Teste único CD-CANVAS-PULSO-20261231 no Bot Chat existente: JARVIS enviou uma única mensagem à SOL, retornou PULSO OK, recibo settled. Contador 0/0 → 1/0 → 1/1 e cabo verde reais no Obsidian. Organização preservada; oito conectados e sete cabos. Movimento do ponto ainda não comprovado em captura contínua. Sem alteração no motor, sidebar ou commit.

### Canvas — tráfego legível no zoom baixo (31/12)

28 verificações da espessura e raio mínimos de eventos reais em zoom 8–180%, 62 focais anteriores e build/verify. Após recarga, oito sessões, sete cabos, retorno anterior 1/1 com cabo verde visível a 12%; demais cordas finas. Sem replay ou envio de nova mensagem. Movimento do pacote em evento posterior ainda pendente. Sem commit.

### Canvas — barbante trançado (31/12)

Cordas mais grossas (4.2px mínimos, 5.2px em atividade), contorno escuro e fibra diagonal em SVG acompanhando a física original, 160 nervuras por cabo no máximo. 33 novos testes, 90 focais anteriores, build/verify. Obsidian: textura e espessura visíveis a 14%, 8/8 conectados e 1/1 confirmado. Preservados layout, motor, sidebar e eventos; sem commit.

### Canvas — física relaxada (31/12)

Física do barbante menos rígida, repouso com folga, limite proporcional e até 1500ms de assentamento. 13 novos testes: atraso inicial 37.9→208.8 unidades no cenário focal, erro final 0.0268; demais focais e build/verify aprovados. Obsidian recarregado com 8/8 e layout a 21% preservados. Textura intacta; sensação de arrasto aguarda CHEFE. Sem commit.

### Canvas — reconexão nativa das tomadas (31/12)

React Flow 12.12.1 onReconnect/reconnectEdge: entrada e saída nos quatro lados, pontas douradas no cabo selecionado e persistência por conexão. Obsidian: JARVIS direita→inferior e SOL esquerda→superior arrastados; OFF/ON manteve, menu automático restaurou. 16 novos testes, build/verify. Cabos reais preservam destinatário e recibos; manual pode mudar par permitido. Nenhum envio, alteração motor/sidebar ou commit.

### Canvas — barbante durante arrasto (31/12)

A prévia nativa de reconexão usa a mesma textura, medida, cor e física do cabo via connectionLineComponent. Hit area ampliada para facilitar seleção. Build/verify, 152 focais anteriores e montagem 8/8; arrasto cancelado preservou a conexão. Quadro durante o arrasto ainda aguarda confirmação do CHEFE. Sem commit.
