# CentralDark visual no Hermes

| Origem somente leitura em F: | Destino no candidato | Encaixe |
| --- | --- | --- |
| `app/native-os/AgentBridgeView.tsx` | `bridge-page.tsx` | Estrutura e helpers visuais `bridge-*`; telemetria, IPC, polling e ações antigas removidos. As métricas disponíveis usam a API nativa descrita em R8; os demais contratos continuam pendentes. |
| `app/native-os/AgentBridgeView.css` | `AgentBridgeView.css` | CSS da Sala copiado; excluído apenas o bloco que alterava o overlay de conexão. Altura do painel adaptada ao workspace Hermes. |
| `app/native-os/native-shell.css` | `native-sidebar.css` | Tokens e seletores visuais da sidebar extraídos; grid raiz, resizer e regras do motor excluídos. |
| `app/native-os/native-data.json` | `app/chat/sidebar/centraldark-sections.json` | Apenas `sections`; registros e estados históricos excluídos. |
| `app/native-os/NativeShell.tsx` e `chat/sidebar/simplified-global-nav.tsx` | `app/chat/sidebar/simplified-global-nav.tsx` | Ícones, grupos e classes de apresentação; navegação, colapso e handlers atuais preservados. |
| `bootstrap-installer/components/brand-mark.tsx` | `plugins/centraldark-visual/brand-mark.tsx` | SVG do logo copiado; import de `cn` adaptado ao frontend. |
| `components/brand-mark.tsx::CentralDarkEye` | `eye.tsx` e reexport em `components/centraldark-eye.tsx` | Geometria e animação copiadas no plugin; o host reutiliza a mesma folha visual sem importar módulos internos do motor. |
| `components/ui/square-alert.tsx` e bloco de `styles.css` | `components/ui/square-alert.tsx` e `styles.css` | SVG e ciclo de 4,9 s copiados, sem mudar estados de notificações. |

Atlas Gojo preservado em `public/centraldark-visual/gojo-neon-segredo.webp`: SHA-256 `96892B96552B8A28C36E4C2BEBED2C0C916B46CED3496BD0C02EE506B07B56CF` (origem e cópia). O `FloatingPet` operacional e o `PetSprite` existente seguem como donos do runtime.

## Encaixe da sidebar no Portal

O rail conserva o resizer e o roteamento Hermes. `native-sidebar.css` traz os blocos originais de colapso e neutraliza apenas o padding externo do Portal. O grupo Hermes fica dentro do scroll único. `wiring.tsx` passa seu único `NotificationBell` ao slot `footerBell`, ao lado do `PortalSettingsMenu`; os outros itens do footer continuam no mesmo dono. A versão lê `$desktopVersion.appVersion` já publicada pelo runtime, sem iniciar leitura ou polling. O texto de recolher/expandir usa as chaves originais `titlebar` pelo registro PT-BR existente.

R7C: a regra `font: inherit` para controles vem de `native-shell.css:31`, escopada à sidebar hospedada; o flyout fora dela já possui seu próprio `font: inherit`. O texto “Criar e evoluir” é alias visual da captura M1 para a chave `Criar e montar` do JSON, que permanece intacta. Mensagens do resizer usam o locale ativo, com inglês como fallback. A versão mostra o `#` e o valor do atom oficial ou sua indisponibilidade, sem acionar o statusbar.

R7D/I-002: os seis grupos voltaram a ser filhos diretos do scroll, como em `NativeShell.tsx`; `.cdos-hermes-tools` envolve apenas Buscar. As duas regras de margem/estado vazio vieram de `native-shell.css:1879-1880`.

R8: o host nativo da rota injeta `readStats` no componente por prop, usando `hermesApi` com GET `/api/system/stats`, `connectionId: 'local'` e `passive: true`. O plugin valida e apresenta apenas CPU, memória, volume de `HERMES_HOME`, uptime e identidade/plataforma presentes na resposta. Nova leitura limpa dados anteriores; falha e ausência de IPC permanecem explícitas. A resposta identifica o destino HTTP, sem provar que seja o computador físico da captura. Forja/Contabo e ações administrativas continuam pendentes. Sem coleta, polling, credenciais ou dependência nova.

R8B: `LocalStatsRoute` preserva a identidade do renderer por `route.render` e só injeta na chave `plugin:centraldark-visual:centraldark-visual:page` com path `/sala-de-controle`. A resposta é sanitizada antes de chegar ao React; métricas parciais distinguem valor usado de total. O host continua dono exclusivo do transporte.

R13: `cursor/` contém os 10 arquivos visuais Ragnarok copiados byte a byte do Halo M1 (componente, CSS e oito PNGs). A UI nativa monta uma única instância `scope="body"` em `ContribWiringContext.Provider`, pois o SDK não expõe cursor global; o componente original usa cursor CSS nativo com hotspot 0,0, animação e cleanup, sem overlay de ponteiro. `NotificationBell` voltou a consumir `copy.tray.title` de `useDiscoveryCopy`, que incorpora a chave PT-BR `redesign.discovery.tray.title` registrada no plugin. Nenhum motor, transportador ou dado operacional foi importado.

R14: a moldura do olho pequeno da Sala reaproveita as três regras existentes de `.bridge-brand-mark` com ancestral `.cdos-agent-bridge` além de `.cdos-shell`; o olho principal e as animações não mudaram. `components/centraldark-eye.tsx` agora reexporta o owner visual `plugins/centraldark-visual/eye.tsx` sem duplicar SVG/timers. A direção host → plugin é permitida aqui; o plugin continua importando apenas React nessa folha, sem ciclo ou nova dependência.

R15: na cópia do cursor M1, somente o seletor genérico da mão usa `:where(...)` em vez de `:is(...)`, para que a seta dos controles desabilitados e o cursor de resize prevaleçam também sobre SVGs descendentes. A sidebar hospeda a regra geral de foco visível dourado do NativeShell e fornece `--portal-focus-ring-color` a partir de `--cdos-gold`; os offsets específicos do Portal permanecem donos de rodapé e resizer.

R18: a Sala formata CPU, percentuais e GiB com `pt-BR` como o helper numérico do AgentBridgeView M1, preservando números brutos das barras e métricas parciais. O último indicador do rodapé reflete apenas o estado desta leitura explícita e seu `detail`, sem afirmar monitoramento contínuo; horário e tempo de sessão seguem indisponíveis. A nota de contrato descreve os controles ainda desabilitados. Contraprova visual/runtime deste acabamento fica com a coordenação após sincronização.

R19: o rodapé da sidebar apresenta `Versão indisponível` quando o valor nativo está vazio ou é o sentinela observado `unknown`; qualquer versão real recebida mantém o formato atual. A origem da versão e sua resolução nativa continuam pendentes, sem alteração no atom ou no transporte.

## Aplicativo nativo, português e persistência

O aplicativo usa o Electron e o motor Python originais. O renderer de desenvolvimento fica em Vite 5174, enquanto o preload mantém o transporte nativo. A Sala lê estatísticas pelo contrato oficial; os números descrevem o Sandbox que respondeu. Não são medições do Windows físico. Os nove controles da Sala sem contrato continuam indisponíveis, com a pendência visível.

O idioma inicial é `pt-br`. Textos estáticos ficam em `src/i18n/pt-br.messages.json`; funções e arrays usam os módulos TypeScript `pt-br.overrides.ts` e `pt-br.redesign.ts`. A composição usa o catálogo inglês como estrutura de base e aplica as traduções portuguesas explícitas. Não executa texto do catálogo como código. O resolver de cópia preserva os idiomas existentes e o registro nativo de extensões.

O carregamento e a recuperação de abertura possuem textos PT-BR independentes do grafo que pode falhar na inicialização. A decoração não intercepta o botão Recarregar. Os rótulos da janela seguem o idioma ativo; os handlers continuam chamando o preload sem argumentos. Os testes cuja expectativa é inglesa fixam `initialLocale="en"`; os testes PT-BR conferem as traduções explícitas e o contrato de funções/arrays.

A verificação de tipos usa o script original `pnpm --dir apps/desktop run typecheck`. Na cópia parcial do Sandbox, arquivos originais de apoio e vínculos de pacotes foram restaurados conforme o lockfile, usando o store já existente. Essa preparação não modifica o gate nem acrescenta dependências ao produto.

O pet operacional é o componente nativo, com o atlas Gojo já preservado. Idioma, escolha e escala pertencem a `HERMES_HOME/config.yaml`; a posição pertence ao perfil Electron. A preservação do código e desses campos não substitui um snapshot consistente do runtime e do perfil, nem prova a reconstrução completa do Sandbox.

O registro da missão permanece em `CentralDark-Core/apps/modulos/checkpoint/HERMES-CORE.md`. Os recibos desta bancada ficam em `D:/SEGREDO/.dev-cache/sandbox-diagnostics`. A aprovação de cada recorte depende de execução e readback; ações administrativas e integrações externas não recebem aprovação por renderizar um botão.

#OBSERVACOES#: owner SOL/root; doc_ref HERMES-CORE.md; data UTC 2026-12-22; escopo Electron/PT-BR e preservação da bancada nativa; efeito: documentar os owners e os limites dos resultados sem duplicar motor ou governança; teste: typecheck nativo e recibos funcionais R20U–R20W; código e documento serão sincronizados no mesmo delta local, sem publicação implícita.

## R20Y — identidade Windows e paridade por capacidade

### #OBSERVACOES#

- Owner: /root; doc_ref: apps/desktop/src/plugins/centraldark-visual/README.md; data UTC: 2026-12-22.
- A identidade visível Windows é CENTRAL DARK. O título do documento, as janelas nativas registradas, o tray e os rótulos de pacote usam o mesmo alvo. O contrato completo está em [Identidade Windows](../../../docs/centraldark-windows-branding.md).
- O ICO, o fallback e as imagens MSIX vêm do conjunto nativo M1, por cópia byte a byte. O olho animado da Sala continua no seu componente. A identidade de instalação, o perfil, os canais, os protocolos e os nomes internos de executável permanecem nos donos existentes.
- O diretório de agentes usa o namespace agentDirectory para os cinco rótulos antes fixados em inglês. A apresentação de This device só muda com prova de origem local e nome padrão exato; nomes de pessoas, agentes, máquinas remotas e nomes personalizados não são regravados. A busca reconhece o nome apresentado e o valor original.
- O rótulo Criar e montar volta ao nome da referência. A alça e o armazenamento de largura continuam nativos do Portal. Larguras medidas em uma bancada são preferências locais, não constantes para o produto.
- A comparação distingue aparência, navegação e integração. Um menu aberto prova sua abertura; não prova execução de serviços ou conectores. Ações ainda sem integração permanecem fora do aceite funcional de paridade acordado.
- Testes e contraprova: reutilizar os testes completos de título/tray/ícone/identidade/PE/recarga e os contratos PT existentes, mais o diretório de agentes. O readback vivo deve conferir título, origem do ícone, idioma, retorno à Sala e estado após a reabertura. Resultado operacional e limites ficam no checkpoint HERMES-CORE.md e nos recibos R20Y/C13, sem inferir pacote instalado a partir de um stage ou build.

## R21 — Sala de Controle, integração nativa (2026-12-23)

- Owner: plugin centraldark-visual e Biblioteca nativa existente; escopo DEV Sandbox M3.
- Abertura do Hermes usa host.navigate('/'); ROV ocupa a aba existente /artifacts?tab=rov; registros usam contribuição ROUTES_AREA.
- Conteúdo de 20 receitas e 14 registros preservado exclusivamente do native-data.json da referência PR #2119. Registros são históricos, não telemetria atual.
- Menus de infraestrutura têm os 14 destinos de expansão observados em M1; campos sem medição mostram indisponibilidade. Não fabricam dados, não ampliam autorização.
- Atendimento comercial, vinculação, Bridge/Cockpit e medições remotas não têm contrato comprovado nesta rodada e permanecem pendentes. Animações originais são preservadas; runtime exige observação separada.

## R21 - Identidade compacta e controles da janela

- Sala header reuses the original installer BrandMark already consumed by the native sidebar: 38px frame, 29px ROV vector, same radius, colors and filled pupil. Preserve the separate animated CentralDarkEye hero and all navigation bindings.
- Sala desktop caption cluster restores native 138 x 34 CSS px; original WindowControls handlers, translations, hit targets and fullscreen behavior remain. Other native pages and compact layouts retain existing CSS.
- Reference and user visual acceptance remain distinct from computed geometry and source readback.

## R21 - Sidebar rollover e alca de largura

- Reuse the original collapsed-header crossfade (150ms) and toggle icon motion (180ms, scale 1.12). Pointer focus no longer traps the glyph after leaving the header; keyboard-visible focus and touch keep their accessible path.
- Restore the original permanent 2 x 34px light grip centered on the existing native 12px Portal resize hit area; gold on hover, keyboard focus or drag, light after release.
- No new splitter or layout owner. Existing pointer/keyboard width handlers, compact/fullscreen guards and reduced motion remain.

## R21 - Indicador de novidades da Biblioteca

- CHEFE (23/12/2026): the existing yellow dot is reserved for future notification of new Library content.
- Fix its positioning on the actual native Library button (cdos-nav-entry) when collapsed. Preserve original 6px size, gold color and static appearance, 5px top/right placement, and existing expanded inline layout.
- Currently decorative (aria-hidden, no animation), not proof of unread/new items. Future activation must consume real Library novelty state and expose accessible notification semantics; no fake counts or simulated events. This round remains visual-only.

## R22 - Registros no acompanhamento
- The existing HistoricalRecordsPage is now contributed to the native sidebar registry. Its row is placed in the original ACOMPANHAMENTO group, using the same registered route as Sala's Missões e registros. Do not duplicate the row in the trailing plugin group.
- Records remain historical (14 preserved entries); no live telemetry or simulated status. Visão geral, Comparar, O que falta and unbound submenus remain explicitly pending until their real owners are mapped.


## R23 - Original Sala eye component
- Reuse the exact CentralDarkEye function from the local installed M1 source, including original SVG attribute order, state and timers. The candidate already has the original hero markup and motion CSS. Small brand marks and all other controls remain unchanged.
- Source equality is not proof of physical visible motion; compare actual pixels before marking PASS.

## R26 - Responsive rail, support destination, and original alerts
- Portal has intermediate drag widths below the old reference's settled expanded width. Preserve one native rail tree, single-line labels and the existing compact identity.
- Reuse the original SupportWorkspace sector and responsive styles via the native route registry. Real account/service actions remain disabled; demo customer fixtures are not exposed as actual records.
- Restore the exact M1 pixel-icon adapter for the existing SquareAlertIcon and 4.9s CSS cycle; semantic warning/error colors and reduced motion remain native.
- No parallel shell, simulated telemetry, new MCP connection, or change to the existing Sala eye.


## R28 - Restore original DEV support workspace
- Recover the complete SupportWorkspace from the historical M1 source, preserving original DEV-only fixtures, filtering, selection, paging and guarded actions. Reuse the original Card/Button presentation locally; no PageCard bleed or parallel service.
- Original support CSS and responsive breakpoints remain the source. Bridge the existing Hermes utility token namespace only within this route. Source parity is checked separately from visual and functional parity.

- Native support header recovered from NativePage/NativeTopTools. Search and bell reuse existing Hermes command palette and notification tray; original local palette/account and 64px breadcrumb are preserved. Library page typography/padding no longer leaks into this route. No new route registry or notification store.

## R29 - Existing SVG hover and online/offline status motion
- Online dots pulse visibly in the existing device, client, filter and active-session states; offline dots use the existing destructive red token, without animation. Unknown/unmeasured infrastructure remains neutral. No telemetry or fixture change.
- Share the existing Sala SVG lift choreography with Atendimento, including name/row hover and keyboard focus. Preserve cable/router/cloud-specific choreography, expanded chevron rotation, eye, disabled actions and reduced-motion preferences.

## R30 - Physical pointer and restrained motion
- R29's one-shot 700 ms animation ended while the physical pointer remained on the row. Reuse the original M1 lift (1 px / 1.06) and chevron (2 px) amplitude; repeat gently at 1.2 s only while hovered/focused.
- Keep existing path-specific SVG effects and reduced-motion guards. Refine both green pulses: core opacity .82-1, scale .94-1.06, halo 2 px at 16%. Red offline and neutral pending remain static.
- Physical host-to-Sandbox pointer and actual screen pixel capture validate this change; no new input path, state mutation or disabled action enabled.


## R53–R55 — Descanso visual nativo do Hermes

O plugin consome o marcador de pausa do renderer e a visibilidade da aba em \`native-visual-rest.ts\`. O grafo Celestial cancela o desenho contínuo; Grafo Vivo suspende consultas e relógios, descarta respostas antigas durante o descanso e atualiza uma vez ao retomar. As visualizações isoladas recebem apenas o estado booleano de pausa, preservando a política de isolamento. Olho, cursor, organograma e animações reaproveitam os controles nativos; o motor de tarefas permanece no seu owner. Nenhuma dependência nova.

A publicação preserva os caminhos portáteis e a prioridade da fonte atual já presentes na MAIN: oito arquivos iguais à versão aprovada da Sandbox e dois reconciliados com a MAIN. A fonte histórica continua explicitamente datada; caminho ausente não vira dado ao vivo.

#OBSERVACOES#: owner centraldark-visual; doc_ref apps/desktop/src/plugins/centraldark-visual/README.md; UTC 2026-12-24; escopo descanso visual e preservação de estado; teste: R53 execução visual, R54 três ciclos de consumo e recuperação dos 71 arquivos, R55 44 testes de oito suítes e typecheck nativo exit 0, contraprova da leitura portátil e do contrato de pausa; recibo: https://github.com/ServerVpss/CentralDark/pull/2328#issuecomment-8042512885. O ensaio visual combinado R55 ficou inconclusivo por falhas de localização/interação da janela interna no teste; a bancada R54 foi restaurada. Não se certifica pacote instalado, novo cold boot, deploy ou continuidade de tarefa real por esta publicação. GPU medida na máquina virtual, não isolada por renderer; RAM preserva estado e não possui promessa de redução.


### Jarvis - conversa exclusiva (DEV)

O primeiro botao abre /centraldark-jarvis; Conversas permanece na rota nativa Hermes. A pagina reutiliza integralmente o Chat e o orbe da referencia M1 (apps/desktop/src/app/native-os/NativePages.tsx, JarvisParticleOrb.tsx, native-shell.css, worktree historico 2e0157dd). Cabecalho reutiliza ReferenceTopTools; integracao usa as contribuicoes nativas de rota. Mensagens e seletores permanecem locais, sem envio ao Hermes ou alteracao real de permissoes. Microfone exige acao explicita e permissao; animacao consome a pausa visual nativa. Nenhum novo motor ou transporte.


### R60-R63 - continuidade da bancada Olympus DEV

A pagina exclusiva do Jarvis usa o orbe original e as contribuicoes nativas de rota, mantendo Conversas do Hermes independente. Em Sobre e atualizacoes, somente o rotulo generico da maquina local usa a traducao existente; nomes personalizados, identidade e estado real da atualizacao nao mudam. O SVG de alerta ja estava integrado com a mesma geometria e ciclo CSS de 4,9 s; nao foi modificado. A origem Git da instalacao foi confirmada como ServerVpss/CentralDark, main; nenhum R2, pacote assinado, atualizador ou motor foi alterado nesta rodada.

#OBSERVACOES#: owner centraldark-visual; doc_ref apps/desktop/src/plugins/centraldark-visual/README.md; UTC 2026-12-24; escopo R60/R61/R63; teste: 20 testes de Sobre e atualizacoes, teste focal Jarvis, typecheck exit 0, sete verificacoes funcionais ao vivo R60. Cinco falhas antigas da suite de navegacao foram reproduzidas antes e depois do R60, sem regressao nova; nao se certifica paridade pixel a pixel nem envio ao motor Jarvis. Inicializacao: 78/78 arquivos de origem e 954/954 arquivos de dependencias comparados na Sandbox; ensaio nativo em workspace privado com rejeicao de preimagem adulterada e reaplicacao; configuracao permanente ativada e relida, sem fechar a Sandbox atual. Cold boot real, atualizacao da instalacao do C e deploy nao executados. Manifesto de origem SHA-256 aba5647a4f452db01e73796c7a919ffc2ab5c90ed622c3db8962f7f81a9a9a17; recibo de ativacao SHA-256 2f4fadf7055b7130aa3928436e2d2bab8398d0936d78299e19388fa119d630e5; testes SHA-256 0c3ebdad2455667d5de7262f7fe70d822755da7c66b96ffe5fdb674e94f4c1cf.


### R64 - Livraria ROV e testes da barra lateral (DEV)

O componente existente apps/desktop/src/app/library/rov-library-page.tsx reutiliza a galeria e o CSS originais do monitor 1. Os vinte templates do catalogo existente sao identicos aos da referencia; nao foi criada outra fonte de receitas. A rota /artifacts?tab=rov, as outras abas nativas e o carregamento local sem refresh de gateway na aba ROV foram preservados. A barra lateral de producao nao sofreu alteracao: os testes usam o idioma explicito, os nomes Agents/Routines atuais e verificam o grupo dedicado da Biblioteca, inclusive ocultacao/restauracao e destino nativo em pt-br.

#OBSERVACOES#: owner native Library e centraldark-visual; doc_ref apps/desktop/src/plugins/centraldark-visual/README.md; UTC 2026-12-24; escopo R64; teste: 154 propriedades visuais iguais, 20/20 cards, 8 verificacoes ao vivo, 12 testes Library, 15 sidebar/preferences, typecheck exit 0. Cinco falhas antigas reconciliadas sem editar o componente de navegacao. Copia validada com clipboard simulado nos testes; sem escrever no clipboard real, executar templates, alterar motor ou depender de R2. Dimensoes de janelas diferentes; nao se certifica identidade pixel a pixel. Recibos no R64 da bancada DEV existente.

### #OBSERVACOES# — Forja: seletores de raiz fora do escopo (2026-12-25)

- Owner: CentralDark visual / ReferenceForja; doc_ref: `apps/desktop/src/plugins/centraldark-visual/README.md`; UTC: 2026-12-25T08:02:47Z; base: `2d6de93d50bf4f5ea8fabcdd88a5e2d8d9f6cd42`.
- Escopo: `apps/desktop/src/plugins/centraldark-visual/reference-sectors/reference-forja.css`. Removidos dois seletores de `:root` que não alcançam elementos dentro de `@scope (.cdos-sector-preview)`; mantida a regra `.centraldark-embedded-forja` e todas as declarações visuais.
- Prova/contraprova: `shell_has_findings` do verificador nativo retornou 1/0/1 (original/candidato/original). Chromium 144.0.7559.96: estilos computados e geometria iguais em 16/16 cenários de DOM representativo, combinando tema, shell, escopo e classe de Forja. `python scripts/check_desktop_design_tokens.py`: 20 → 19 ocorrências `shell-ancestor-has`, 9 outras violações inalteradas; exit 1 devido às pendências preexistentes. Nenhum gate ou baseline modificado.
- Limite: ensaio isolado de CSS; não comprova desempenho, renderização integral do Electron, instalação ou deploy. Blob candidato CSS: `ae321c250e0469c33d1b8d1bc4c11c3664086345`. Próximo cursor: tratar os seletores remanescentes com seus owners nativos, sem repetir esta prova enquanto a dependência permanecer igual.

### #OBSERVACOES# — lote integral do verificador visual (2026-12-25 UTC)

- Owner: CentralDark visual + host nativo de páginas contribuídas; doc_ref: `apps/desktop/src/plugins/centraldark-visual/README.md`; base: `9edcd0b78d87f4eb4ee29e3c3029651122fce8eb`. Escopo: 19 achados shell-ancestor-has e 9 achados de tokens restantes após a Forja. Preservados o verificador, o baseline, as paletas e os handlers da janela.
- Efeito: regras globais inalcançáveis removidas do escopo local do Cockpit; estado do conteúdo conhecido pelo componente, sem busca por descendentes da página; marcador da barra nativa com `useRootAttribute` no host existente, limitado ao plugin CentralDark e à posição/montagem da página, sem observar descendentes do chat. Valores de tipografia, resizer e insets preservados nos tokens nativos, tabelas geradas pelo script oficial. Nenhuma exceção à fronteira do SDK.
- Prova local: `python scripts/check_desktop_design_tokens.py` exit 0, 0 findings, 0 undefined, docs current; quatro advisories preexistentes de tokens não consumidos permanecem. `PYTHONDONTWRITEBYTECODE=1 pytest -q -p no:cacheprovider tests/scripts/test_check_desktop_design_tokens.py`: 145/145 PASS. Chromium 144.0.7559.96: 116/116 cenários A/B representativos com igualdade das propriedades computadas e geometria selecionadas; observação real de montagem, movimentação, cabeçalho e desmontagem da página, sem callback em mutação de mensagem; sequência de estados true/false/true/false/true/false/true e nenhuma notificação após cleanup. TypeScript 5.8.3: transpileModule de 4 arquivos alterados, zero diagnósticos de erro. 36 blobs de referência conferidos com a revisão base. Contraprova: baseline anterior 28 achados versus candidato 0, verificador e baseline sem alteração.
- Limite: ensaio Linux em DOM representativo com CSS fonte; não equivale a build completo, paridade de todos os pixels, testes Vitest React ou benchmark do Electron/Windows. Dependências node_modules ausentes; testes React adicionados mas não executados localmente. Próximo passo: CI e medição de latência no runtime instalado, sem alegar aceleração não medida. Evidência vinculada ao commit, hashes dos arquivos candidatos conferidos antes da publicação.
