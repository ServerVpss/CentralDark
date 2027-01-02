# CentralDark visual no Hermes
<!-- @owner: centraldark-visual; @last_updated: 2027-01-02T10:38:01.670Z -->

| Origem somente leitura em F: | Destino no candidato | Encaixe |
| --- | --- | --- |
| `app/native-os/AgentBridgeView.tsx` | `bridge-page.tsx` | Estrutura e helpers visuais `bridge-*`; telemetria, IPC, polling e ações antigas removidos. As métricas disponíveis usam a API nativa descrita em R8; os demais contratos continuam pendentes. |
| `app/native-os/AgentBridgeView.css` | `AgentBridgeView.css` | CSS da Sala copiado; excluído apenas o bloco que alterava o overlay de conexão. Altura do painel adaptada ao workspace Hermes. |
| `app/native-os/native-shell.css` | `native-sidebar.css` | Tokens e seletores visuais da sidebar extraídos; grid raiz, resizer e regras do motor excluídos. |
| `app/native-os/native-data.json` | `app/chat/sidebar/centraldark-sections.json` | Apenas `sections`; registros e estados históricos excluídos. |
| `app/native-os/NativeShell.tsx` e `chat/sidebar/simplified-global-nav.tsx` | `app/chat/sidebar/simplified-global-nav.tsx` | Ícones, grupos e classes de apresentação; navegação, colapso e handlers atuais preservados. |
| `bootstrap-installer/components/brand-mark.tsx` | `components/centraldark-brand-mark.tsx` | SVG do logo copiado; import de `cn` adaptado ao frontend. |
| `components/brand-mark.tsx::CentralDarkEye` | `eye.tsx` e reexport em `components/centraldark-eye.tsx` | Geometria e animação copiadas no plugin; o host reutiliza a mesma folha visual sem importar módulos internos do motor. |
| `components/ui/square-alert.tsx` e bloco de `styles.css` | `components/ui/square-alert.tsx` e `styles.css` | SVG e ciclo de 4,9 s copiados, sem mudar estados de notificações. |

A prévia decorativa fixa e o atlas duplicado foram retirados por decisão do CHEFE. O `FloatingPet` e o `PetSprite` nativos continuam como donos únicos do mascote operacional, sem alterações. A referência histórica do atlas original permanece no Git (SHA-256 `96892B96552B8A28C36E4C2BEBED2C0C916B46CED3496BD0C02EE506B07B56CF`).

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


### Jarvis - conversa exclusiva (registro histórico de DEV)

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

## Revisão 02/01/2027 — fronteira visual pelo SDK

A tabela histórica acima descreve etapas anteriores, não as permissões atuais de importação. O plugin integrado `apps/desktop/src/plugins/centraldark-visual` permanece o proprietário da experiência CentralDark, ativo por padrão; o host mantém somente contratos genéricos.

- Sidebar e grupos: `sidebar-layout.tsx`, `centraldark-sections.json`, `brand-mark.tsx`.
- Biblioteca ROV: `rov-library.tsx` e `rov-library.css`; receitas originais preservadas.
- Ragnarok: contribuição de overlay do plugin. Mascote operacional nativo do Hermes preservado; a prévia fixa e o atlas duplicado foram retirados.
- Alertas: `impact-alert.tsx` e `impact-alert.css`; ícone nativo de fallback no host.
- Temas, fontes e traduções de marca: defaults declarativos e `locale-brand-overrides.json`; preferências explícitas ganham precedência.
- CSS de todos os componentes: `styles-lifecycle.ts`, montado no registro e retirado no descarte.
- Contratos públicos: SDK, áreas de contribuição, navegação, ícones, biblioteca, aparência e locale; guardas de importação nos dois sentidos.

A desativação deve retirar contribuições, estilos e defaults, sem remover preferências explícitas. A reativação deve restaurar as contribuições. O motor, autenticação, transporte e gerenciamento nativo de agentes não integram esta alteração. Validação focal: 187 casos aprovados em testes de componentes, contratos, guardas e ciclo do carregador real. Ciclo ON/OFF/ON visual do plugin comprovado na Casa; título/bandeja e release integral ainda pendentes; não declarar FIXED_POINT global.

### R20Z — moldura de página no plugin (02/01/2027)

O CHEFE apontou o canto superior arredondado em Configurações. Causa: `portal-shell.css` exigia a reserva de controles à direita e selecionava `[data-glass-raised]` como filho direto, mas `OverlayView` introduz um `div` intermediário. A regra de acabamento da CentralDark foi transferida para `visual.css` do plugin, corrigindo o caminho real da moldura e seu brilho, inclusive quando não há reserva de controles; browser e painel em mosaico continuam excluídos, assim como os handlers de arraste e botões nativos. O candidato real mostrou o canto reto após HMR; teste `styles-lifecycle.test.tsx` 2/2 PASS (correspondência ao DOM, negativo browser/mosaico, desmontagem). O Hermes OFF recupera CSS original; não alterar motor. Sem instalação ou publicação. Candidato atualizado na mesma bancada, título/bandeja e gates integrais permanecem pendentes.


## 02/01/2027 — revisão dos itens comprovados, candidato Casa

Referência canônica: [RULES — rastro semântico](../../../../../CentralDark-Core/RULES.md#rastro-semântico-obrigatório--código-e-documentação-juntos). O mesmo checkpoint é `CentralDark-Core/apps/modulos/checkpoint/HERMES-CORE.md`. Revisão restrita ao checklist verde, base `bce240464688a8ba5885e0086789e7f478de7107`; manter pendências sem alteração funcional nem promoção.

### Correções focais desta revisão

- IDs de anexo e envio: reutiliza randomUuid do próprio Hermes em vez de crypto.randomUUID, que não está disponível em HTTP comum; import sem uso removido.

- Teste do ciclo de plugin: confirma ausência da prévia fixa, sem alterar mascote operacional. Baseline geral: 197/198, falha reproduzida nesta expectativa obsoleta.
- Locale: remove re-registro de 7.645 chaves já nativas, preserva as sete palavras de redesign, 319 overrides de marca e 16 rótulos próprios; 16.905 entradas comparadas sem diferenças padrão. Escolha de perfil não conflitante deixa de ser sobrescrita; precedência nativa de chaves deliberadas de marca não foi modificada.
- Chat: uma projeção nativa pública por recibo autenticado, preserva anexo somente e elimina texto bruto/diretriz duplicada (25/25 testes isolados).
- Janela baixa: editor com anexo mantém área do histórico, orbe sem corte e fade proporcional (4/4 cenários de Chrome; geometria normal preservada).
- Ouvir resposta antiga: reutiliza texto público do histórico nativo de owner exato, sem RPC duplicado. Mensagens ocultas, pendentes, ambíguas ou de owner contraditório não tocam (12/12 testes isolados).
- Cartões: protege chaves de propriedades sensíveis/compridas e mantém status de erro/interrupção explícitos; ausência comum continua indisponível. Não implementa recuperação bruta ausente no Hermes.

A revisão não modifica motor, permissões, autenticação, transporte, perfil, orbe/ditado pendentes, React Flow ou telemetria remota. Material previamente comprovado permanece preservado; resultado integrado, SHAs e eventuais limites são registrados no mesmo checkpoint.

A tabela gerada de `apps/desktop/DESIGN.md` foi sincronizada com o verificador oficial. Os dez tokens retirados da tabela global continuam no escopo correto: tipografia do JARVIS e grip da sidebar no plugin; movimento do placeholder compartilhado em `tokens/motion.css`. Nenhum valor visual foi removido nesta regeneração. O verificador retornou zero achados e zero variáveis indefinidas.


**Resultado da revisão:** 252/252 testes em 23 suítes no lote integrado principal. A ordenação automática ampla foi rejeitada após 3 suítes falharem por inicialização/ciclo do SDK (`atom is not a function`). Restaurada a ordem anterior; mantidas somente as correções materiais e IDs nativos. Contraprova focal final 114/114 em 7 suítes, incluindo as três afetadas; `randomUuid` gera dois IDs distintos válidos mesmo sem `crypto.randomUUID`. Regra de aprendizado: não ordenar reexports do SDK indiscriminadamente, a ordem pode ser funcional. Lint não homologado: 210 erros e 82 avisos no recorte final (predominantemente ordenação/formatação; refs de ciclo de vida exigem abordagem específica, não suprimir regra). Rastro estrutural oficial: 94 arquivos, 426→0 apontamentos; não equivale ao verificador global de fluxo. `git diff --check` do recorte: exit 0. A janela original retornou conectada e preservou histórico/controles. Sem publicação.

### Vínculo semântico dos arquivos materiais já revisados

**Isolamento da casca e contratos genéricos do host** — Ciclo e navegação por contribuições nativas; sem dependência privada.

- @code_ref: apps/desktop/oxlint-plugins/desktop-rules.mjs
- @code_ref: apps/desktop/oxlint-plugins/desktop-rules.test.mjs
- @code_ref: apps/desktop/oxlint.config.ts
- @code_ref: apps/desktop/src/plugins/centraldark-visual/plugin.tsx
- @code_ref: apps/desktop/src/plugins/centraldark-visual/styles-lifecycle.ts
- @code_ref: apps/desktop/src/plugins/centraldark-visual/styles-lifecycle.test.tsx
- @code_ref: apps/desktop/src/plugins/centraldark-visual/bundled-lifecycle.test.tsx
- @code_ref: apps/desktop/src/sdk/index.ts
- @code_ref: apps/desktop/src/sdk/app-overlays.ts
- @code_ref: apps/desktop/src/app/contrib/wiring.tsx
- @code_ref: apps/desktop/src/app/contrib/surfaces.tsx
- @code_ref: apps/desktop/src/app/contrib/native-caption.ts
- @code_ref: apps/desktop/src/app/contrib/native-caption.test.tsx
- @code_ref: apps/desktop/src/app/routes.ts
- @code_ref: apps/desktop/src/contrib/sidebar-layout.ts
- @code_ref: apps/desktop/src/contrib/visual-icon.ts
- @code_ref: apps/desktop/src/app/library/library-contrib.ts
- @code_ref: apps/desktop/src/app/redesign/portal-page-drag.css
- @code_ref: apps/desktop/src/app/redesign/portal-shell.css

**Identidade, sidebar, ROV, cursor e mascote** — Marca, menus, 20 receitas e cursor preservados; preview fixo retirado.

- @code_ref: apps/desktop/src/app/chat/sidebar/simplified-global-nav.tsx
- @code_ref: apps/desktop/src/app/chat/sidebar/simplified-global-nav.test.tsx
- @code_ref: apps/desktop/src/plugins/centraldark-visual/sidebar-layout.tsx
- @code_ref: apps/desktop/src/plugins/centraldark-visual/native-sidebar.css
- @code_ref: apps/desktop/src/plugins/centraldark-visual/visual.css
- @code_ref: apps/desktop/src/plugins/centraldark-visual/centraldark-sections.json
- @code_ref: apps/desktop/src/app/library/library-page.tsx
- @code_ref: apps/desktop/src/app/library/library-page.test.tsx
- @code_ref: apps/desktop/src/plugins/centraldark-visual/rov-library.tsx
- @code_ref: apps/desktop/src/plugins/centraldark-visual/rov-library.css
- @code_ref: apps/desktop/src/plugins/centraldark-visual/brand-mark.tsx
- @code_ref: apps/desktop/src/plugins/centraldark-visual/impact-alert.tsx
- @code_ref: apps/desktop/src/plugins/centraldark-visual/impact-alert.css
- @code_ref: apps/desktop/src/components/ui/codicon.tsx
- @code_ref: apps/desktop/src/components/ui/pixel-icon.tsx
- @code_ref: apps/desktop/src/components/ui/square-alert.tsx
- @code_ref: apps/desktop/src/lib/pixel-icons.test.tsx
- @code_ref: apps/desktop/src/plugins/centraldark-visual/cursor/components/RagnarokCursor.tsx
- @code_ref: apps/desktop/src/plugins/centraldark-visual/app-overlays.test.tsx

**Leitura local passiva da Sala de Controle** — CPU, RAM e disco do alvo local; sem inferir telemetria remota.

- @code_ref: apps/desktop/src/plugins/centraldark-visual/bridge-page.tsx
- @code_ref: apps/desktop/src/app/contrib/local-stats-route.tsx
- @code_ref: apps/desktop/src/app/contrib/local-stats-route.test.tsx

**Aparência e idioma por contribuição nativa** — Defaults reversíveis e escolhas explícitas preservadas.

- @code_ref: apps/desktop/src/i18n/context.tsx
- @code_ref: apps/desktop/src/i18n/context.test.tsx
- @code_ref: apps/desktop/src/i18n/languages.ts
- @code_ref: apps/desktop/src/i18n/languages.test.ts
- @code_ref: apps/desktop/src/i18n/profile-locale.test.tsx
- @code_ref: apps/desktop/src/i18n/registry.test.ts
- @code_ref: apps/desktop/src/i18n/pt-br.messages.json
- @code_ref: apps/desktop/src/plugins/centraldark-visual/locale-brand-overrides.json
- @code_ref: apps/desktop/src/themes/appearance-defaults.ts
- @code_ref: apps/desktop/src/themes/appearance-defaults.test.tsx
- @code_ref: apps/desktop/src/themes/context.tsx
- @code_ref: apps/desktop/src/app/redesign/tokens/motion.css
- @code_ref: apps/desktop/src/app/redesign/tokens/raw.css
- @code_ref: apps/desktop/src/app/redesign/tokens/type.css
- @code_ref: apps/desktop/src/styles.css

**Chat, histórico, anexos e controles nativos** — Sessão exata, resposta, anexo e imagem comprovados; projeção pública única.

- @code_ref: apps/desktop/src/plugins/centraldark-visual/jarvis-chat-connection.ts
- @code_ref: apps/desktop/src/plugins/centraldark-visual/jarvis-chat-connection.test.tsx
- @code_ref: apps/desktop/src/sdk/native-attachments.ts
- @code_ref: apps/desktop/src/sdk/native-attachments.test.ts
- @code_ref: apps/desktop/src/sdk/sent-attachment-rows.tsx
- @code_ref: apps/desktop/src/sdk/sent-attachment-rows.test.ts
- @code_ref: apps/desktop/src/sdk/native-session-controls.tsx
- @code_ref: apps/desktop/src/components/assistant-ui/directive-content.tsx
- @code_ref: apps/desktop/src/components/chat/media-attachment.tsx

**Compositor, mensagens, rolagem e cartões** — Layout e responsividade; permanece a mesma interface.

- @code_ref: apps/desktop/src/plugins/centraldark-visual/jarvis-page.tsx
- @code_ref: apps/desktop/src/plugins/centraldark-visual/jarvis-page.css
- @code_ref: apps/desktop/src/plugins/centraldark-visual/jarvis-activity-visual.test.tsx
- @code_ref: apps/desktop/src/app/chat/composer/portal/portal-placeholder.tsx
- @code_ref: apps/desktop/src/app/chat/composer/portal/portal-placeholder.test.tsx

**Conversa, legendas e leitura falada no chat** — Reutiliza áudio, voz e player nativos por sessão autorizada.

- @code_ref: apps/desktop/src/sdk/native-session-voice.tsx
- @code_ref: apps/desktop/src/sdk/native-session-voice.test.tsx
- @code_ref: apps/desktop/src/sdk/native-transcript-read-aloud.ts
- @code_ref: apps/desktop/src/sdk/native-transcript-read-aloud.test.tsx
- @code_ref: apps/desktop/src/sdk/native-voice-transcript.tsx
- @code_ref: apps/desktop/src/sdk/native-voice-transcript.test.tsx

**Atividade e detalhes públicos das ferramentas** — Identidade, status, expansão nativa por owner e proteção de conteúdo.

- @code_ref: apps/desktop/src/sdk/transcript-activity.ts
- @code_ref: apps/desktop/src/sdk/transcript-activity.test.ts
- @code_ref: apps/desktop/src/sdk/native-public-tool-details.ts
- @code_ref: apps/desktop/src/sdk/native-public-tool-details.test.ts
- @code_ref: apps/desktop/src/sdk/native-tool-details.tsx
- @code_ref: apps/desktop/src/sdk/native-tool-full-details.tsx
- @code_ref: apps/desktop/src/sdk/native-tool-full-details.test.ts
- @code_ref: apps/desktop/src/sdk/native-session-timeline.ts
- @code_ref: apps/desktop/src/sdk/native-session-timeline.test.ts
- @code_ref: apps/desktop/src/components/assistant-ui/tool/fallback.tsx

**Retirada de código legado e prévia duplicada** — Preserva owners nativos e origem Git.

- @code_ref: apps/desktop/src/app/chat/sidebar/centraldark-sections.json | @removed: true
- @code_ref: apps/desktop/src/app/library/rov-library-page.tsx | @removed: true
- @code_ref: apps/desktop/src/app/library/rov-library.css | @removed: true
- @code_ref: apps/desktop/src/components/centraldark-brand-mark.tsx | @removed: true
- @code_ref: apps/desktop/src/components/centraldark-eye.tsx | @removed: true
- @code_ref: apps/desktop/src/components/pet/centraldark-visual-preview.tsx | @removed: true
- @code_ref: apps/desktop/public/centraldark-visual/gojo-neon-segredo.webp | @removed: true
### 02/01/2027 07h04 Bahia — lint do recorte, correção da causa
- 210 erros → 0 no mesmo universo de 72 arquivos, 82 regras originais, 78 avisos (antes 82). Nenhuma configuração/gate global desativada. Seis fontes de voz e anexos/controles preservam lifecycle e segurança; sete apontamentos de referência eram flags/cancelamento/medição imperativa em vez de espelho reativo, detalhados nos comentários locais conforme precedentes oficiais. Não silenciar espelhamento de átomo real. 203 ordenações/curly corrigidas por proprietário; quatro avisos de promises nos testes de voz tratados com await.
- SDK: a organização automática havia exposto dependência circular entre SDK, native-session-voice, portal-voice-strip e Hermes Bots (data/avatar-image inicializam atom no topo). Atom e computed agora vêm da primeira importação já existente de nanostores e são reexportados como os mesmos bindings locais. Novas exportações agrupadas alfabeticamente nos locais nativos; nenhuma alteração da API, duplicação ou executor. Prova do candidato com overlay Vite no arquivo exato: 81/81 nas três suítes que acusavam a regressão, mais 32/32 voz e 30/30 anexos nos estágios exatos. Reaproveitadas provas anteriores dos demais componentes por equivalência de AST/imports/props, sem cruzar spread.
- Referências: [Hermes upstream 97a4ab0a](https://github.com/NousResearch/hermes-agent/commit/97a4ab0a5517dd63f6d5db9da91ba786877d4f33), [SDK upstream a343b71a](https://github.com/NousResearch/hermes-agent/commit/a343b71a4c881eb21766844eb528754a7fac9d88), [regra Perfectionist 5.14.0](https://github.com/azat-io/eslint-plugin-perfectionist/blob/v5.14.0/docs/content/rules/sort-exports.mdx), Oxlint 1.96.0, React 19.3.1, TypeScript 6.0.3. Veja checkpoint HERMES-CORE.md com os hashes e provas. Sem publicação, sem novo recurso; avisos e gate CI global não homologados.
### 02/01/2027 07h14 Bahia — avisos do mesmo recorte: 78 → 0
- Mesmo universo de 72 arquivos e 82 regras originais: 0 erros, 0 avisos, exit 0. Lista exata SHA-256 B60C89EDBFE3D8F818C768C5F555DE258D0EFAE24210044876182F84C4845FCE. Teste novo de owner/memo explícito em verificação separada: 1 arquivo, 82 regras, 0 avisos/erros. Não houve alteração de configuração do lint, dependências ou SDK de entrada.
- 52 avisos DOM: testes usam container/ownerDocument para onde a UI pertence, ou window.document para efeitos deliberadamente globais de estilo/cursor; assertivas preservadas. 22 promessas: await act nos testes, navegação declarativa com descarte explícito do retorno segundo o padrão do Hermes/HashRouter; onboarding aguarda navegação, recuperação de idioma conserva catch/retry/cancelamento. 4 deps: memo de primitivos de identidade estável, voz consulta estado vigente no mount de snapshot nativo estável e detalhes capturam recibo/owner por useEffectEvent acionado apenas pela chave reativa exata. Não ampliar autorização, novo executor ou fetch.
- Contraprova: 6/6 testes plugin, 83/83 UI nativa, 25/25 navegação/idioma, 29/29 chat/anexos/identidade, 20/20 voz/recibo e 1/1 fixture independente de busca sob demanda e resposta tardia descartada após mudança de owner. Os testes de estabilidade novos ficam versionáveis no owner, sem export adicional. Provas válidas do SDK (81/81) e dos demais cones não foram repetidas. Não somar suites como cobertura integral; avisos runtime act/Tooltip de componentes nativos são outra categoria e CI global não foi executado.
- Consulta oficial: React [useEffectEvent](https://react.dev/reference/react/useEffectEvent), [RTL API (baseElement)](https://testing-library.com/docs/react-testing-library/api/#baseelement), React Router 8.5.3/HashRouter e padrões atuais do Hermes; Context7 e Find Skills conforme escopo, sem instalar habilidade. Aplicação local com hashes, mesmo JARVIS conectado e histórico existente. Não publicar/não reinstalar.
- @code_ref: apps/desktop/src/sdk/native-owner-memo.test.tsx
### 02/01/2027 07h38 Bahia — CI completo em andamento (não homologado)
- Typecheck original integral: exit 0 após integração de OAuth (restaurar prefixo de imports/tipos informado no histórico; 32/32 foco, guardas preservados), approval TS2367 (9.180/9.180 combinações equivalentes), reconstrução exata de arquivos omitidos do checkout e links de pacotes já presentes. Sem novo motor nem alteração de autenticação.
- ui-node inicial: 668/708 arquivos, 5841/5846 testes, 35 suites bloqueadas; corrigido guard de window no SSR com padrão local, comparação de paths POSIX/Windows no teste de status, mock incompleto de refresh e restauração dos assets HEAD; reteste de 39: 33 arquivos passaram, seis pendências (cron mocks/cache, shell PATH, relay.py omitido, dois timeouts). Sem repetir 668 verdes. Teste de título nativo terá contraprova após remoção de título redundante (aria-label mantido). UI/Electron/bundle continuam em andamento. Lint completo inicial 22 erros/7 avisos em diff; lote parcial voz/approval e whitespace integrado, orb revisado em staging ainda aguardando prova. Não declarar CI global verde.
- Rastro semântico das fontes adicionais, escopo mínimo do gate:
- @code_ref: apps/desktop/src/lib/mcp-oauth-host.ts
- @code_ref: apps/desktop/src/store/local-setup-offer.ts
- @code_ref: apps/desktop/src/app/redesign/status-roles.test.ts
- @code_ref: apps/desktop/src/sdk/open-session-refresh-in-place.test.ts
- @code_ref: apps/desktop/src/app/chat/composer/hooks/use-composer-voice.ts
- @code_ref: apps/desktop/src/lib/voice-live.talk-over.test.ts
- @code_ref: apps/desktop/src/lib/voice-live.ts
- @code_ref: apps/desktop/src/lib/voice-playback.ts
- @code_ref: apps/desktop/src/lib/voice-playback.test.ts
- @code_ref: apps/desktop/src/app/chat/composer/hooks/use-voice-live-conversation.ts
- @code_ref: apps/desktop/src/sdk/native-session-approvals.tsx
- @code_ref: apps/desktop/src/sdk/native-session-approvals.test.ts

### 02/01/2027 07h51 Bahia - validação oficial autorizada (draft)
- Lint integral nativo exit 0, TypeScript integral e renderer final typecheck exit 0. Build isolado aprovado antes do refinamento final Orb; cron 9/9. CI global ainda pendente, executores Windows saturados; usar CI oficial sem trocar a instalação. Ver HERMES-CORE.md.
- @code_ref: apps/desktop/src/plugins/centraldark-visual/JarvisParticleOrb.tsx
- @code_ref: apps/desktop/src/plugins/centraldark-visual/JarvisParticleOrb.test.tsx
- @code_ref: apps/desktop/src/plugins/centraldark-visual/jarvis-native-voice.ts
- @code_ref: apps/desktop/src/plugins/centraldark-visual/jarvis-native-voice.test.tsx
- @code_ref: apps/desktop/src/plugins/hermes-bots/cron-load.test.ts
- @code_ref: apps/desktop/src/plugins/hermes-bots/cron-rpc-error.test.ts
 - @code_ref: apps/desktop/src/sdk/native-session-voice.tsx
- 08h02 Bahia: reproduzido erro Hermes Bots Create group esperado, group.createAction literal observado. A causa foi import estático do strip de voz durante inicialização do SDK, via metadata Bots que depende do SDK. Menor ajuste: lazy do PortalVoiceStrip só na chamada ativa, fallback encerra chamada imediatamente, sem alterações no motor, traduções ou expectativas. Stage C5D6AD81567D13ABBC5EFC66F1B2039221F0BD352DAE98937700828F575E0574, integrado com rastro atualizado SHA256 9589C51FA8B82149F6B717E5E9151F7BB0CC634DD10BF889BDF36ABF2D3A6CD3. Caso focal 1/1 após falha, 9/9 voz nativa, 82 regras lint 0/0. Revalidar apenas suites afetadas da UI e aceitação visual da transição quando cabível.

### 02/01/2027 08h11 Bahia - retestes focais UI e CI reconciliado
- UI: dos 34 arquivos afetados/sem resultado, 28 passaram em reteste; 6 arquivos com 9 falhas residuais corrigidas nos contratos de fixture sem reduzir assertivas. Composição 1776 da rodada original + 28 do reteste + 6 com provas focais = 1810/1810 arquivos com evidência acumulada por cone, não uma nova execução integral. Focal locale/radio 42/42, sidebar/probe 5/5, OAuth 2/2. CI oficial necessário no HEAD final. 4 todo preexistentes preservados.
- CHEFE autorizou correção do CI no rascunho #2356. 49 YAML + actions.lock, 149 conflitos introduzidos no merge ea132e4456; dois pais limpos. Remoção somente de blocos de conflito, preservada versão com pins SHA e as duas mudanças de runner fora dos blocos. 67/67 parser YAML, zero erros de parse Actionlint, 69 diagnósticos de schema/runner no actionlint 1.7.7 não confundidos com prova global. Manifest SHA256 24c36f18bde7b8fb23f3b8c21b6e43968fb71a9b598d1d09efa04c90a6af02c5. Commit CI local 7e5784b1490e8dc6ba86621a7619552b91d7a981; root tree 37e9731fea4b41eb024d138428437726753d091d. Native PR trigger sem caminho de publicação; EasyPanel hook anterior da branch retornou 404, sem aceitação comprovada. Não editar MAIN/deploy.
- @code_ref: apps/desktop/src/sdk/index.test.ts SHA256 6DC47FFA66DE5C692EE20217AFCE5E611850CB854E1FFBE29DD27CD234B0A8D0
- @code_ref: apps/desktop/src/components/assistant-ui/linear-issue-link.test.tsx SHA256 29D247226150D2153810276AEAC413AFF98C508D3CD0934A3E39E1B48468BDBF
- @code_ref: apps/desktop/src/plugins/hermes-bots/cron-detail.test.tsx SHA256 3123ACDB0772C6395FEB7D52DCFA6BD3413A50D07BAD0094182155A922D2C16B
- @code_ref: apps/desktop/src/contrib/radio-plugin.test.ts SHA256 3CC1B4E34CC4007A82641D0D06CD97C70EE0DE841B38801E08C8E4F478CE3F65
- @code_ref: apps/desktop/src/app/chat/sidebar/simplified-plugin-pages.test.tsx SHA256 5CA55B54CBFFE8F8E7AD49C7E70C4B75DE777DAD18AB585DE50BFB6C580A448A
- @code_ref: apps/desktop/src/contrib/contract-probe.integration.test.tsx SHA256 97FACE7F3287A5EB78B19897A0F7DF961FA6AD5FAC7C1CB676E030FDB1906402
- @code_ref: apps/desktop/scripts/msix-uap13-autoupdate.test.mjs SHA256 187DBC4DF54275336A45E4DB921A514A4569FC3064A93425684BC14E4BEA23C0
- 08h21 Bahia: CI health original em run53289377594 job165030126663 (base MAIN 24e765e) apontou 21 bloqueios de complexidade e tamanho. Cinco escopos independentes em estágio: Electron/main + voice hook; conexão Jarvis; página Jarvis; SDK index/full-details/read-aloud/transcript; aparência (integrador). Nenhum limite alterado. Aparência @code_ref: apps/desktop/src/themes/appearance-defaults.ts, extração keepFirstStringDefault preserva validação e primeira contribuição, CC23→8 e helper4, 10.000/10.000 equivalências determinísticas, 4/4 testes reais, lint original exit0 e 0 avisos novos. SHA256 88AA4C772EC6E465915D10E8B8B08BAF7C7600149BF7C6316C260A39B038D4A8. CI repo guards: AGENTS 81.684 >32.000, cadeia >30.600, autor GH DAMACIO confirmado mas email ainda sem mapa (correção oficial candidata); CHEFE consultado sobre preservar owners e compactar índice. NÃO desabilitar gates. Typecheck renderer final anterior ao health exit0, não repetir sem cone alterado.

### 02/01/2027 08h26 Bahia - health ratchet / contraprovas
- 21 bloqueios medidos pelo código oficial: 2 Electron/voz, 7 conexão Jarvis, 3 página Jarvis, 8 SDK, 1 aparência. Correções preservam validação e estado. Medidas focalizadas de todos os cones abaixo dos limites; 75/75 main/voice, 25/25 conexão, 32/32 página, 53/53 SDK, 4/4 aparência. Não marcar CI global verde até executar HEAD final.
- @code_ref: apps/desktop/electron/main.ts SHA256 6F92B773968719032985AE0D8E0E33EF205F8E0C68F29D0323E6678B271D695A | 17356→17345 linhas, 75 testes lote, TS Electron 0.
- @code_ref: apps/desktop/electron/app-window-title.ts SHA256 615C1710BEB94E9E93BAB8D49208B7A718764D90C5FBBE0B32672553009DB6EB | CC callback9; 15/15 title/tray, TS 0.
- @code_ref: apps/desktop/electron/app-window-title.test.ts SHA256 0E7B034F255746A9C779CC0C85A33D1FC5520A15290596F3FE301808C455F445 | 15/15 title/tray.
- @code_ref: apps/desktop/src/app/chat/composer/hooks/use-voice-live-conversation.ts SHA256 C322C42DC8F816480FBFD441E499411F5FF7A329540806DCE1ACB0C8785899E2 | 302→297 linhas próprias, 60/60 voz.
- @code_ref: apps/desktop/src/plugins/centraldark-visual/jarvis-chat-connection.ts SHA256 3C410453A21A3CB451BEB1B1696DBFF1A190052ED53562EAC531EA26C5553A2A | 7 caps corrigidos, 98 unidades sem achado, 25/25 testes, TS0/lint0.
- @code_ref: apps/desktop/src/plugins/centraldark-visual/jarvis-page.tsx SHA256 C1721DFC0191F6DD17072A5E8783E920FF461890DD79523A6C0B865AE1EAD8DD | CC 34/46/70→19/13/19, 32/32 testes.
- @code_ref: apps/desktop/src/sdk/index.ts SHA256 E48D32E619970FEF083E517ACC8BE669F0A2991ADEAFB811DBBADD546869252B | 2029→1998 linhas, SDK 53/53 composto.
- @code_ref: apps/desktop/src/sdk/theme-exports.ts SHA256 86215DB50B55ADAA3FFA0899FDC5402AAFA665274450543526510CD96DC729AF | Sem nova API; SDK 53/53 composto.
- @code_ref: apps/desktop/src/sdk/native-tool-full-details.tsx SHA256 FE47B9AA9BF8ED8AFF77DF90F415A80760E49D83471A65EECB5BF856995DB439 | CC 47/25/43/24→15/12/11/18, 11/11 testes.
- @code_ref: apps/desktop/src/sdk/native-transcript-read-aloud.ts SHA256 6B54168BD89D9E5E0D223724EB967EAA35A500374DFE7467529AE26E038C1E8A | CC27/32→12/19, 12/12 testes.
- @code_ref: apps/desktop/src/sdk/transcript-activity.ts SHA256 15A42F1AB4FCFEFFE59232B2C6877577C46D74D18E1E0245B54A5A94E92EE86D | CC35→19, 7/7 testes.
- 08h27 Bahia: JS shard1 real job165030126095 falhou apenas por 5 sort-imports no arquivo de MAIN posterior à bancada, @code_ref: apps/desktop/src/app/session/hooks/use-message-stream/gateway-event/accepted-observation.test.ts. Blob anterior 63f70d05; candidato c453a214f6d234d886d199ffdbf9b53ece798605 SHA256 2472f7703a117925c05ada1c039145b48084210dcd9d3bb76d4da157d4d07ea6, Oxlint1.96.0 5→0 e 5/5 Vitest4.1.12, corpo byte-exato e pragma jsdom primeira linha. Stage C, aplicar somente índice branch; não substituir versão antiga ativa da Casa. TypeScript renderer/Electron final atual exit0/0, health caps focais encerrados, rastro semântico 124/124. Documentos guard aguardam aprovação específica.
- 08h31 Bahia: shard2 real job165030126116: 904 arquivos/9023 testes PASS, uma suite falhou coleta por mock incompleto de @/store/session; @code_ref: apps/desktop/src/sdk/profile-routing.test.ts. Fixture adiciona spies setAwaitingResponse/setBusy/setMessages conforme submit.ts real e assert que não há mutação fora do escopo. Overlay candidato SHA 27D906DD1894397881D17EC56430E733E6F7D56A9491E62FCA4DEE45816A538B, 50/50 testes isolados, 82 regras lint 0/0. Integrado com rastro SHA 8A48317A9EF4DFE37E6F884A6B829C8228C1B1F6457FFB56C5E1C92E2E48E211. Nenhuma mudança runtime.
- 08h32 Bahia: CHEFE autorizou regularização AGENTS/owner e atribuição real no mesmo draft. Dois blocos remanescentes de merge ea132e44 elevaram Core AGENTS de 9.529 para 81.684; 661/668 linhas históricas não vazias dos conflitos localizadas nos owners ou HEAD, sete variantes explicadas, 75 anchors explícitos dos 82 IDs históricos. Restaura índice validado + ponte Aprendizado228 upstream-first, mantém owners e histórico no commit anterior. Gate original check_agents_md_size.py blob c86fdfa131b8f9b331aaa644911a935ab3a673ff: 21 AGENTS, root11946, Core9750, child8875, cadeia máxima30571/30600 exit0. Candidato Core AGENTS SHA 2285f8f1be7bbb7fd7d762a50a09201878ce6ce66a253ac83bd979e2c9880150. CORPUS-04 owner Zendrive: somente parágrafo aponta extension.js/self-test.mjs atuais, preserva recibos; 839/839 linhas, blob base1e19c8f4, SHA candidato23ecef4534a760185d573ca8ed90d3566e550fb3fc5411cc7493f16d5100a0fc; reversão byte a byte. Atribuição de três commits confirmada GitHub author.login DAMACIO, método add_contributor oficial torna is_mapped false→true, 1 arquivo, idempotente; sem trocar identidade ou histórico. Commit local health f8240d6e5dec21aaa543b4038caaea0affcc5102, CI original ainda não homologado. Nix3/3 e 9 jobs CI aprovados; Docker/PM/SDK restantes em andamento. Sem merge/deploy.
