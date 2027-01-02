---
title: "DESIGN SISTEMA"
date: 2026-07-02
tags: ["consciencia"]
updated: 2026-11-29
---

# Design System — Sistema 3D Tátil "Esmeralda"

> **Regra fixa do projeto:** todo o ecossistema CentralDark usa o mesmo design.
> Não criar paleta nova, fonte nova ou sombra nova sem combinar antes.


<!-- CENTRALDARK_VISUAL_HERANCA_20261124 -->
## 🪬 Lei de modernidade herdada — todos os projetos (24/11/2026)

**Decisão do CHEFE:** toda interface nova ou alterada — desktop, janelas auxiliares, instalador, atualizador, autenticação/pareamento, painel, site e futuros projetos — deve **herdar a identidade e os componentes do Design System CentralDark já existente**, sem criar design system paralelo, reescrever funcionalidade ou inventar paleta/fonte/sombra. Este documento é o **owner transversal do contrato visual**; cada aplicação mantém seu owner de implementação e seus tokens/estilos concretos.

**Herança não significa forçar um único tema.** Consultar o tema/pele ativo e os identificadores já registrados. A Esmeralda é a identidade institucional documentada aqui; respeitar os temas globais `emerald`/`operational`/`forge` e as quatro peles independentes do Cockpit (`default`/`ouro`/`ops`/`esmeralda`). Não misturar os dois seletores, inventar quinta pele ou converter automaticamente a aparência Forja/dourada em verde. Preservar o design aprovado do CENTRALDARK · OS (PR #2119) em sua própria superfície.

**Contrato de adoção para toda aplicação:**
1. **Antes de desenhar:** localizar este owner, `visual-design-method`, o design local (`apps/desktop/DESIGN.md`, quando for o desktop) e a fonte de tokens/componentes no código.
2. **Reusar primeiro:** componentes de janela, botões, tipografia, cores semânticas, elevação, foco, movimento, responsividade e acessibilidade do tema ativo; adaptar tecnologia diferente por mapeamento de tokens, **sem copiar runtime/handlers**.
3. **Paridade integral:** incluir instalador, updater externo, splash, login, erros, permissões, modais, notificações e janelas auxiliares, não apenas a página principal. Estados claros/escuros e `prefers-reduced-motion` quando aplicáveis.
4. **Preservar comportamento:** scripts de atualização, autenticação, IPC, sessão, nomes técnicos Hermes e interfaces de compatibilidade não mudam por decisão estética. História/atribuição upstream permanece.
5. **Exceção controlada:** componente visual exclusivo só quando os owners existentes não atendem; justificar o motivo, registrar no mesmo owner e aprovar a escolha humana quando necessário.
6. **Provar antes de aprovar:** checar tokens e builds, comparar telas no runtime real, testar fluxo funcional e regressões nos temas existentes. `DOCUMENTED != EXECUTED`; `MERGED != DEPLOYED`; `STATIC_CHECK_PASS != VISUAL_PASS`.

<a id="centraldark-casca-visual-motor-preservado"></a>
**Complemento do CHEFE — casca visual e motor preservado (29/12/2026; todos os forks e produtos CentralDark):** personalizar a identidade pela camada de apresentação, reutilizando o owner visual nativo (marca, logotipo, cores, nomes exibidos, textos, estilos, tokens e componentes), sem modificar o motor por motivo estético. Preservar APIs, protocolos, agentes, integrações, autenticação, dados, identificadores técnicos, nomes de pacotes, serviços, bindings, variáveis de ambiente, compatibilidade, licenças e atribuição upstream. Não fazer substituição global de nomes; um identificador interno não é texto de interface. Alteração funcional ou de infraestrutura exige objetivo próprio e autorização correspondente, sem ser disfarçada de branding; manter as configurações de implantação já autorizadas.

**Caso concreto — CentralDark OS Bot:** em [ServerVpss/Centraldark-OS-Bot](https://github.com/ServerVpss/Centraldark-OS-Bot), reutilizar `packages/brand/`, `packages/ui/`, `packages/i18n/` e os pontos nativos de nome de apresentação (`packages/contracts/src/product-name.ts` e `package.json#productName`, após verificar seus consumidores). Manter `@openbot/*`, `--openbot-*`, `name`, `desktopName` e demais contratos técnicos no lugar; não renomear Workers/bindings para trocar a marca. O motor OpenBot continua recebendo as melhorias oficiais; preservar as correções locais legitimamente autorizadas e consultar o upstream antes de resolver divergências. Comparar o delta do fork, testar a aparência e os fluxos existentes no mesmo candidato; uma mudança visual não autoriza enfraquecer testes. Isolamento reduz a superfície de conflitos de merge, não garante conflito zero. [Aprendizado L228](../APRENDIZADOS.md#228-hermes-fork-delta-mínimo-teste-isolado-e-promoção-segura). Decisão normativa; isolamento integral e regressão no runtime do Bot ainda exigem prova.

**Rastro da descoberta:** em 24/11/2026 a janela externa de atualização do CENTRALDARK · OS ainda usava `scripts/desktop-update/ui.html` (superfície independente), enquanto o desktop já tinha `apps/desktop/src/app/native-os/NativeShell.tsx` e `apps/desktop/src/app/updates-overlay.tsx`. Conclusão: modernização no app principal **não garante** modernização das outras janelas nem que o binário instalado contenha o mesmo commit. Corrigir o menor delta em cada owner, com teste; não criar atualizador novo.

**Implementação e continuidade:** `CentralDark-Core/.agents/skills/visual-design-method/SKILL.md` governa o método; `CentralDark-Core/LEIA-ME-IA.md` é ponte de entrada; `CentralDark-Core/docs/CONSCIENCIA/APRENDIZADOS.md` guarda a lição; `CentralDark-Core/docs/CONSCIENCIA/LEMBRANCAS/README.md` aponta para a decisão. **Esta cláusula documenta a obrigação; não afirma paridade de runtime comprovada.**
<!-- /CENTRALDARK_VISUAL_HERANCA_20261124 -->


---

## Mensagens de erro em duas camadas

Na interface do cliente, use **PT-BR simples**: diga o que não foi possível fazer e qual ação é segura agora. Não mostre código interno, HTTP, stack, token ou caminho de arquivo. Quando existir um rastro verificável, exiba **Referência do atendimento: CD-…** e o botão **Copiar referência**, com confirmação acessível. Preserve a referência selecionável se a cópia falhar.

No log, mantenha o diagnóstico técnico seguro e a mesma referência. Use **Tentar novamente** apenas se a repetição for segura; se o efeito anterior for incerto, use uma ação de verificação. Exemplo: **Não foi possível vincular seu dispositivo.** Verifique se o vínculo foi concluído. Se o problema continuar, fale com o suporte.

## Identidade

- **Apelido oficial:** Esmeralda
- **Inspiração:** Linear · Vercel · CLI tools · iOS nativo
- **Modo padrão:** light (claro). Dark também polido.
- **Cor de assinatura:** emerald (verde escuro elegante, não neon)
- **Tipografia:** Geist (sans) + Geist Mono (mono) — Google Fonts

## Tokens (em `src/index.css`)

Todos os valores são HSL em variáveis CSS. Light + dark.

```
--background, --foreground          fundo/texto principais
--card, --card-foreground           superfícies
--primary, --primary-foreground     emerald, ações principais
--primary-glow                      emerald brilhante (hover, glow)
--secondary, --muted, --accent      neutros e secundárias
--destructive, --success, --warning estados
--border, --input, --ring           contornos
--radius                            raio padrão (0.5rem)
--gradient-gold                     "verde" emerald gradient
--gradient-card                     gradiente leve para cards
--glass-bg, --glass-border          glassmorphism leve
--chart-1..5                        séries de gráfico
```

## Utilitários globais (3D Tátil)

Já existentes em `src/index.css`:

| Classe | Uso |
| --- | --- |
| `shadow-3d` | sombra base — botões e cards principais |
| `shadow-3d-soft` | sombra suave — superfícies secundárias |
| `shadow-3d-primary` | sombra com tinta emerald — CTA |
| `shadow-3d-destructive` | sombra vermelha — ações destrutivas |
| `shadow-3d-pressed` | sombra "afundada" — estado pressionado |
| `shadow-side-right` | sombra lateral direita — submenus |
| `rounded-xl` / `rounded-lg` | raio padrão |
| `active:translate-y-[1px]` | clique tátil — sempre adicionar em botões |
| `icon-glow` | brilho atrás de ícones em logos |
| `glass-subtle` | header translúcido |
| `bg-grid` | grid de fundo (login/landings) |

## Padrão de Card

```tsx
<Card className="rounded-xl border-border/40 shadow-3d-soft">
  <CardHeader className="pb-2">
    <CardTitle className="text-sm">Título</CardTitle>
  </CardHeader>
  <CardContent>
    ...
  </CardContent>
</Card>
```

## Padrão de Botão

```tsx
<Button
  size="sm"
  className="h-8 rounded-lg shadow-3d-primary active:translate-y-[1px] hover:bg-primary-glow"
>
  Ação
</Button>
```

## NÃO fazer

- ❌ Hardcode de cor (`text-white`, `bg-black`, `bg-[#xxx]`) — quebra dark mode
- ❌ Misturar fontes diferentes de Geist/Geist Mono
- ❌ Trocar emerald por roxo/azul/etc sem aprovação
- ❌ Sombras inventadas — use `shadow-3d*` ou `shadow-sm` do Tailwind
- ❌ Border-radius diferente do `--radius` global

## Onde está aplicado

| Tela | Status |
| --- | --- |
| `LandingCentralDark` (home) | ✅ referência visual |
| TelePainel — todas as páginas | ✅ |
| Mega Painel (`/mega-painel`) | ✅ |
| Auth / Portal | ✅ |
| Landings de módulos (WhatsApp, CRM, Financeiro) | ✅ |

## Temas globais oficiais (decisão do SEGREDO/CHEFE, 2026-08-24)

```text
CENTRALDARK_VISUAL_MODEL =
  ONE_DESIGN_SYSTEM
  + THREE_GLOBAL_OFFICIAL_THEMES

THEMES=[emerald, operational, forge]
THEME_SCOPE=APPLICATION_GLOBAL
EVERY_CENTRALDARK_PAGE_INHERITS_ACTIVE_THEME=true
THEME_SWITCH != REDESIGN
```

Não são três estilos para escolher "qual serve melhor para este artefato" —
são três peles sempre disponíveis no seletor global. Estrutura, layout,
componentes, navegação e conteúdo não mudam entre elas; só os valores de
token trocam. `emerald` continua o tema padrão atual.

| Tema | Registro | Fonte real |
| --- | --- | --- |
| `emerald` (default) | Institucional — verde esmeralda escuro, Geist | Este doc + `src/index.css` |
| `operational` | HUD/controle — navy + ciano + vermelho de alerta | Cartão operacional (5 etapas) |
| `forge` | Premium/lendário — shell preto/marrom, bordas bronze-dourado, tipografia mono dourada, interior pergaminho/foil claro | `.agents/skills/visual-design-method/assets/forja-de-cartas.html` (`sha256:e8f4016dcf8b2b6f9806d8ef29a5105506ef5eba5225f3aeff9b78bcb301f348`) |

### Owners/consumidores vivos por superfície

Reusar estes — não criar segundo sistema de design nem árvore de tokens paralela:

| Superfície | Owner | Estado da fonte em 2026-12-23 |
| --- | --- | --- |
| App principal / TelePainel / portal | `src/shared/theme/ThemeProvider.tsx`, `ThemeToggle.tsx`, `src/index.css` | Só `light/dark/system`; falta dimensão de paleta |
| Hermes Desktop | `apps/desktop/src/themes/context.tsx`, `apps/desktop/src/themes/presets.ts` (relativos à raiz do repositório) | Fonte atual localizada; equivalência dos temas institucionais e renderização ainda pendentes |
| Cockpit no Desktop | `apps/desktop/DESIGN.md`, `apps/desktop/src/app/native-os/native-shell.css` (relativos à raiz do repositório) | Contrato do consumidor identificado; cobertura visual pendente |

Bolt e HUB foram aposentados no candidato da PR #2319; não são owners ativos nem alvos de restauração.

`GLOBAL_COVERAGE` só é verdadeiro quando as 3 superfícies acima consumirem o
mesmo `ThemeId` e o mesmo conjunto de tokens semânticos. Enquanto isso não
estiver provado (build + render real de cada superfície nos 3 temas), tratar
como `PARTIAL_COVERAGE`, nunca como concluído.

<!-- #OBSERVACOES# | CENTRALDARK.VISUAL.ESMERALDA
@owner: docs/CONSCIENCIA/ARQUITETURA/DESIGN-SISTEMA.md
@code_ref: apps/instinto-superior/src/styles.css
@last_updated: 2026-10-18
@estado: STYLE_PATCH_PREPARED; RUNTIME_PROOF_PENDING
@next_cursor: CI + comparacao visual do cockpit vivo + recibo.
-->

### Esmeralda metálica no Cockpit — evolução visual, sem tema extra (2026-10-16)

A opção já existente `esmeralda` em `apps/instinto-superior/src/components/central/DesignCenter.tsx` continua com **o mesmo identificador e a mesma persistência** (`centraldark.cockpit.pele`). O owner `CockpitShell.tsx` continua aplicando `data-pele-cockpit={pele}` no **mesmo componente principal**: não reconstruir Hermes, Hub, Forge, Goals, Recibos ou handlers a partir do HTML demonstrativo.

O acabamento em `apps/instinto-superior/src/styles.css` evolui apenas a regra escopada `.cockpit-pele[data-pele-cockpit="esmeralda"]`: grafite metálico, vidro escuro, relevo sutil, iluminação esmeralda, acessibilidade de foco e o verde de assinatura `#00ff88`. `default`, `ouro` e `ops` não são alterados. O HTML Visual DNA é **referência de aparência**, não novo runtime ou fonte de dados.

**Rastro vivo obrigatório:** em qualquer mudança futura de acabamento, o agente que editar `styles.css` deve atualizar `@last_updated` do arquivo e da observação Esmeralda, ajustar este owner de design com o novo estado e data/hora, e preservar `@code_ref` para permitir comparação automática por diff. Não confundir imagem HTML independente com capacidade integrada.

**Gate de promoção:** build no mesmo SHA, seleção em tempo real, persistência após reload, preservação de aba/formulário/sessão, teste de navegação autenticada, capturas desktop/mobile e comparação de regressão das outras peles. `STATIC_CHECK_PASS != BUILD_PASS != LIVE_RUNTIME_PASS`. Aplicação global no Desktop atual continua **não comprovada** até validar o owner vigente; HUB e Bolt aposentados não integram o denominador de cobertura.



### Microinterações Michelin · 18/10/2026

O léxico cognitivo A–Z e as oito legendas do Modo Michelin não constituem paleta, tema, componente autônomo ou engine. A fonte única fica em `apps/instinto-superior/config/harness-module-registry.json#cognitive_lexicon`; a projeção já existente `InfraestruturaSistema.tsx → Biblioteca()` lê essa fonte sem replicar strings em JSX. A proveniência integral é `apps/instinto-superior/docs/INSTINTO-MANIFESTO-INCREMENTAL.md#d005`.

**Acabamento permitido:** somente `styles.css` com CSS escopado por `.cockpit-pele[data-pele-cockpit="esmeralda"]`, deslocamento vertical de 1–2px, escala 1.045–1.06, transição 180ms no hover/foco e sombra esmeralda discreta. Sem animação infinita, sem estado operacional inferido da animação, sem modificar cores/handlers dos outros temas e sem interferir em SVGs `animate-spin` que sinalizam carregamento real. `prefers-reduced-motion: reduce` já desliga transições globais.

**Prova necessária antes de promoção:** JSON parse + unicidade 42/8; parse TypeScript do componente; CSS sintático; captura e testes de interação desktop/mobile, redução de movimento, teclado, quatro peles, contraste, auth e deploy no SHA exato. O hover de ícone não é prova de execução de modelo nem de telemetria. `UNKNOWN != PASS`.

## Cartazes canônicos e memória visual

Os quatro cartazes aprovados pelo SEGREDO/CHEFE são testemunhas visuais do
mesmo design system e estão catalogados em
[`docs/BRAIN/08-ARTEFATOS-VISUAIS/CARTAZES-CANONICOS/`](../../BRAIN/08-ARTEFATOS-VISUAIS/CARTAZES-CANONICOS/README.md).
O `manifest.json` dessa pasta fixa hashes, proveniência e relações semânticas.
Eles não criam paleta, runtime ou autoridade paralela: este documento continua
o owner de design; a skill `visual-design-method` governa o método; índices e
grafos são projeções reconstruíveis.

## Quando criar visual novo

1. Confirmar com o usuário antes
2. Adicionar tokens novos em `src/index.css` (light + dark) — e, quando for
   token de paleta, também em `operational`/`forge`
3. Adicionar utilitário em `src/index.css` se for reutilizável
4. Atualizar este doc
5. Atualizar memory `mem://design/sistema-3d-tatil` se mudou regra

---


<!-- CENTRALDARK_HARNESS_COCKPIT_BUILDER_ALTHE_REFERENCIA_20261021 -->

## Cristal de interface — Builder dentro do Harness, sem duplicar Cockpit (2026-10-21)

**Intenção expressa pelo CHEFE (capturas da Casa):** “cristaliza esses cores e esses botões aí pra eu saber lá onde tem o cockpit; veja as abas”. A referência é a bancada Alethe/estilo workspace mostrada em capturas (modal “Olá, CENTRALDARK”; Conta, Recursos, Controle remoto, Aparência, Integrações, homepage Builder, agente selecionável e terminais). **Não** aprova substituir os owners da CentralDark, clonar serviços nem tornar Alethe o segundo Harness principal.

**Leitura da aba real:** Browser conectado `http://127.0.0.1:8080/sala-controle`, título “Cockpit CentralDark — Sala de Controle”, consulta nesta sessão em 21/10/2026. A aba expôs as entradas de navegação abaixo. Essa leitura prova **DOM/controles renderizados**, não clique funcional, integração física Win32, sessão privada, build Windows ou execução de agente.

### Mapa de encaixe no Cockpit existente

| Referência visual mostrada | Entrada/owner CentralDark a REUTILIZAR | Estado atual / menor delta |
| --- | --- | --- |
| Tela inicial “O que você quer construir?”, seletor agente, pasta K:, modo e envio | `CockpitShell.tsx` → `CentralDark Estúdio` (`aionui`) e Builder do Shell `apps/modulos/Bolt/source` | **A compor dentro do Harness**; escolha de Claude/Codex/Copilot/Cursor/Antigravity/OpenCode é UI até autenticação e PID/ACK medidos. Não sobrescrever `Builder Bolt` (fábrica de sites distinta). |
| Barra esquerda projetos/agentes e dock persistente | Harness lateral esquerdo já existente (`Abrir ferramentas`, Gram, Goals, Buscar módulos) | Preservar moldura lateral, foco, restauração, perfis e instâncias nativas; evolução incremental da casca, sem segunda sidebar. |
| Editor/Cockpit multiabas + painel direito Markdown | `centraldark-harness-abas`, `Sistema CentralDark`, `💎 Obsidian`, Grafo Vivo | Mesmas abas internas; Obsidian **original** com vault e plugins; janela Win32 incorporada requer teste separado. Links `obsidian://` não provam docking. |
| Terminais inferiores e “novo terminal/projeto” | `skills/vs-code-restore` PR #1880 + desktop Bolt / Harness + MCP oficial | Conectar aos mesmos PIDs/sessões, jamais criar pseudo-shell ou reexecutar CLIs sem consentimento. |
| Configurações Conta, Organização, Aparência, Controle remoto | `Configurar Harness`, `Admin CentralDark`, `Design Center`, auth existente | Um painel de configurações reutilizando perfis e políticas; controle remoto **desligado por padrão**. |
| Recursos: Navegador, Graphify, MCP & Skills, Playwright, Orquestração, GSD Sync, AI Memory | `Sistema CentralDark` / `Inventário`, `Raio-X`, `Goals`, `Hermes`, `Minha Oficina`, `Obsidian` | Mapear disponibilidade com proprietário e prova por capacidade. “Ativado” no protótipo de referência **não atesta** recurso instalado na CentralDark. |
| Integrações (9router, Spotify, Discord, CLI) / Plugins | `Admin CentralDark`, `Sistema CentralDark`, catálogo MCP e cofre existente | Não reinstalar providers nem duplicar vault. Nunca copiar segredos das imagens. |
| Home com atividade, progresso, recibos | `Visão geral`, `Recibos`, `Gênesis · Michelin`, `Dream` | Fontes atuais e idempotentes; números do protótipo de referência não são métricas da Casa. |

**Abas renderizadas e existentes na leitura:** Visão geral; Portal; Builder Bolt; Mapa PR #1873; CentralDark Gram; Minha Oficina; Design Center; Goals; Gênesis · Michelin; Claude; Dream; Estrutura; Raio-X; Recibos; Forja; Permissões Forja; Admin CentralDark; Sistema CentralDark; Hermes; Obsidian; Estúdio; Unigram; Regras Forja; Inventário; Agent Mode; HTML Consolidation; Downloads. A origem primária é `apps/instinto-superior/src/components/central/CockpitShell.tsx`, `TabsList` + `HARNESS_DESTINOS`, sem criar menu paralelo.

**Ações da moldura que já existem:** lateral esquerda `Abrir ferramentas`, Gram, Goals, `Buscar módulos`; lateral direita `Sistemas`, Hermes, `Configurar Harness`; rodapé `Sync`, `Pacotes`, `Configurar moldura`; topo `CentralDark Estúdio`. Preservar atalhos, teclado e ícones, não reproduzir botões decorativos sem handler.

### Correção de design — somente as peles já existentes no Cockpit

**Correção expressa do CHEFE em 2026-10-21:** o aplicativo usado como exemplo (Alethe) demonstra *funções, comandos, ergonomia, navegação e gerenciamento de janelas*, **não** define a aparência da CentralDark. A tabela anterior com cores violeta/índigo era uma inferência indevida do observador; foi retirada deste contrato e está **revogada como sugestão de design**. Não aplicar a paleta da referência visual ao Builder, Shell ou Cockpit.

**Owner real das quatro peles do Cockpit:** `apps/instinto-superior/src/components/central/DesignCenter.tsx`, `PeleCockpit` e `usePeleCockpit`:
- `default` — **Instinto Superior · padrão** (**fallback**, inclusive quando não houver preferência salva);
- `ouro` — **Breu & Ouro**;
- `ops` — **Ops · Ciano**;
- `esmeralda` — **Esmeralda**.

**Persistência já existente:** `centraldark.cockpit.pele`. `CockpitShell.tsx` aplica `data-pele-cockpit={pele}`. O Builder hospedado pelo Harness deve **herdar essa escolha**, aplicar tokens/estilos do owner existente e conservar a mesma navegação; **nenhuma pele ou quinta paleta será criada**. Não forçar a pele ativa para outra cor; `default` continua o comportamento padrão definido no código.

**Não confundir categorias:** o registro histórico de **três temas globais** `emerald`/`operational`/`forge` é outro contrato, de cobertura entre aplicações; **não é a lista dos quatro IDs `default`/`ouro`/`ops`/`esmeralda`** do Cockpit. Preservar ambos os contratos e reconciliar por owner, não inventar equivalência sem prova.

**NEXT_CURSOR corrigido:** `REUSE_EXISTING_FOUR_SKINS → BUILDER_USES_CURRENT_PELE → VERIFY_TAB_NAVIGATION → BUILD_SAME_SHA → VISUAL_REGRESSION_FOUR_PELES → RECEIPT`. Até teste: `UI_DESIGN_INHERITANCE=NOT_PROVEN`.

**Divergências concretas medidas no source da PR #1895 (HEAD no início desta leitura: `b3427c9da167cdc41aaf5814bcb1db12c61c4d50`):** `builder-bolt` usa `MenuVisualCentralDark` com “ESTRUTURA VISUAL” e “Integração pendente”; `aionui` hoje dá link para aplicativo externo/protótipo; `obsidian` despacha `obsidian://open?vault=BRAIN` ou ponte desktop e informa janela independente. **Não declarar completo.**

**OWNER/WRI​​TER:** este cristal é **apenas documentação** em `DESIGN-SISTEMA.md` na PR #1895. `CockpitShell.tsx` e Shell mantêm o integrador da Casa como **único escritor**. Sem alterar CSS, handlers, processos, autenticação, drives ou runtime nesta rodada.

**NEXT_CURSOR:** `MAPA_TAB_ID → ESCOPAR_ESTILO_BUILDER → CONECTAR_HANDLERS_ORIGINAIS → MANTER_BOLT_DISTINTO → OBSIDIAN_NATIVE_TEST → BUILD_SHELL_K_F → VISUAL_BEFORE_AFTER → RECEIPT`. `DOCUMENTED != IMPLEMENTED != LIVE_TESTED`.



<!-- CENTRALDARK_GLOBAL_THEME_TRIALS_SEPARATE_20261021 -->
### Experimento comparativo autorizado: três temas globais em prévias isoladas (2026-10-21)

**DECISÃO DO CHEFE:** trazer `emerald`, `operational` e `forge` para o **Design Center → Temas globais · 3 prévias**; exibir as cores reais dos owners existentes e a composição do Cockpit para comparar antes de decidir se deve fundir temas. Os três permanecem **independentes**, **não** viram mais três peles do Cockpit, **não** entram no seletor atual e **não** modificam `bolt_theme` nem `centraldark.cockpit.pele`.

**Proveniência histórica dos tokens:** os valores de miniatura a seguir vieram do Bolt aposentado; não são fonte ativa nem prova de equivalência. O owner Desktop atual está identificado na tabela de consumidores acima. O menu/paleta de quatro peles é `apps/instinto-superior/src/components/central/DesignCenter.tsx` e `styles.css`. Os valores abaixo são amostras reais do código atual, **apenas fixtures de miniatura** e não uma engine de tema duplicada.

| Tema global independente | Fundo dos tokens do Bolt | Painel | Cor de ação |
| --- | --- | --- | --- |
| `emerald` | `#f0fdf4` | `#ffffff` | `hsl(152 65% 32%)` |
| `operational` | `#05070d` | `#0b1420` | `#4fc3ff` |
| `forge` | `#100d07` | `#1d1709` | `#c0902b` |

**Implementação no PR #1895:** `DesignCenter.tsx` adiciona `TabsTrigger value="temas-globais"` e `TabsContent` com três cartões não executáveis, `data-cd-theme-preview` por identidade e painel simulado (topo, navegação, botões, artefato, estados). O modo Forge exibe painel-pergaminho `#ecdbae` conforme token real. Somente prévias independentes, sem writes de storage, downloads, serviços, processos ou modificação da identidade atual.

**Invariantes e próximos gates:** quatro peles permanecem `default` / `ouro` / `ops` / `esmeralda`; equivalência dos três temas globais com quatro peles **NÃO PRESUMIDA**. Após leitura do PR e teste de build do mesmo SHA, conferir no Cockpit local menu de aparências, as sete identidades distintas, foco/legibilidade, responsividade e preferência inalterada mesmo após reload. Somente o CHEFE decide `MANTER_SEPARADOS`, `FUNDIR` ou `DESCARTAR_PREVIAS` depois da comparação. `SOURCE_COMMITTED != LIVE_CASA_VERIFIED`.

**NEXT_CURSOR:** `READBACK_3_PREVIEWS → BUILD_SAME_SHA → CASA_PULL_AUTHORIZED → LIVE_RENDER_DESIGN_CENTER → FOUR_SKINS_PRESERVED → CHEFE_DECIDES_IF_MERGE`.


## Conexões Rápidas

- [[00-LEIA-PRIMEIRO]] — portão de entrada
- [[MAPA-DO-CEREBRO]] — visão geral
- [[CONSCIENCIA]] — documento mestre

## Marca CentralDark em SVG

A marca do olho usada na autorização MCP é a referência visual para ícones e marcas vetoriais da CentralDark. Sua geometria está em `MarcaROV` no [código da autorização MCP](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/blob/ff5fa98c82a3edd4e63e34885a05294946c8fa70/web/src/routes/mcp-autorizar.tsx#L30). Ela usa `currentColor` para acompanhar o tema. Prefira SVG para marcas e ícones escaláveis. Preserve formatos adequados para fotografias e recursos que exijam imagens rasterizadas.

Ao criar ou alterar uma interface CentralDark que exiba essa marca, consulte esta referência, reutilize o componente ou recurso disponível no owner da superfície e reconcilie a aparência com o desenho oficial. Adapte a integração à tecnologia da superfície e preserve acessibilidade, contraste e funcionalidade. Em interfaces existentes, aplique a mudança progressivamente quando a área fizer parte do trabalho autorizado. Registre as superfícies ainda pendentes no HUD existente e valide a renderização e os estados afetados.

**Lei permanente — um olho, uma fonte SVG (29/11/2026).** A identidade CentralDark usa uma única definição editável da geometria do olho ROV (a referência `MarcaROV` acima), sem variantes redesenhadas nem cópias independentes. Reutilizar o owner visual existente `apps/desktop/src/components/brand-mark.tsx`, componente `CentralDarkEye` em consolidação na missão [#2172](https://github.com/ServerVpss/CentralDark/pull/2172). Os consumidores devem importar a definição comum; quando a tecnologia ou o empacotamento não permitir importação direta, derivar o recurso no build da mesma fonte, com proveniência verificável, nunca manter outra geometria editável. Preservar as referências históricas.

- Usar o olho oficial na identidade, logomarca, cabeçalhos e entradas de navegação que representam a CentralDark e seu agente. Escudos continuam reservados às funções de segurança, autorização e proteção; não substituem a marca.
- Preservar `viewBox`, paths, círculo externo, pupila e proporções do SVG. A superfície controla apenas tamanho, moldura, cor semântica por `currentColor` e ativação de movimento. O olho principal mantém a animação original `ObservingEye` do Agente Remoto (piscar, olhar, focar, voltar ao centro), inclusive redução de movimento; marcas compactas podem permanecer estáticas. Animação não representa saúde ou autorização.
- Reusar antes de criar. Em cada alteração visual, conferir a origem do SVG, ausência de definição concorrente no cone alterado, igualdade da geometria no runtime, legibilidade e estados afetados. Registrar no HUD existente o consumidor, revisão e contraprova.
- **Marca compacta do topo:** quando a intenção for paridade com o Agente Remoto Rust/Tauri, reutilizar a apresentação real de `centraldark-halo-main/src/App.tsx#agent-titlebar-icon` e `src/App.css`: olho estático 25 × 25 px, viewBox 32, traço 1.2, moldura 38 × 38 px, raio 11 px, dourado `oklch(0.82 0.15 88)`, fundo `oklch(0.12 0.012 260)`, borda `color-mix(in oklab, currentColor 40%, transparent)`. Igualdade de paths não prova paridade visual: conferir estilos computados, dimensões e fundo no consumidor real. Preservar tamanhos contextuais dos outros controles e animação do olho principal. Correção comprovada no Desktop DEV em [PR #2172](https://github.com/ServerVpss/CentralDark/pull/2172#issuecomment-7261351998), não cobertura global.
- **Favicon oficial das superfícies Web — decisão do CHEFE (02/12/2026):** utilizar o mesmo olho ROV da CentralDark como ícone da aba, favorito e metadado visual equivalente de cada aplicação Web própria. Derivar `favicon.svg` da única geometria oficial, sem redesenho nem segunda fonte editável. Preservar `viewBox`, paths, círculos, proporções e espessura do traço; aplicar a cor semântica dourada conforme os tokens do Design System, com contraste e leitura em tamanho reduzido. Usar SVG estático para o favicon (sem temporizadores ou estados operacionais); a animação permanece no componente principal, conforme o contexto. Em HTML, declarar `<link rel="icon" type="image/svg+xml" href="/favicon.svg" />` ou o caminho equivalente resolvido pelo base path. Reusar antes de criar: quando o empacotamento exigir artefato local, gerar o SVG a partir da fonte comum e verificar a igualdade geométrica. Validar HTTP 200, `Content-Type: image/svg+xml`, referência no HTML e renderização da aba; registrar consumidor, revisão e resultado no HUD existente. Não alterar autenticação, API ou motor MCP para aplicar a identidade.
- **Contraprova inicial, Commander Web DEV (02/12/2026):** em `CentralDark-DesktopCommanderMCP/web`, `public/favicon.svg` foi derivado de `src/components/centraldark-eye.tsx` (origem `BridgePanel.jsx`, blob `6a53949a1c973dc3b41a407ab7bfe74f9c30c129`); `index.html` referencia o SVG. Forja Linux `127.0.0.1:5175`: HTML e SVG HTTP 200, `Content-Type: image/svg+xml`, viewBox e path oficial confirmados. A geração automática no build, a publicação, a confirmação visual da aba e a cobertura dos demais consumidores continuam pendentes.
- Migração progressiva dos consumidores legados (Desktop, Halo, instalador/atualizador, autorização MCP, Web e demais superfícies autorizadas). Não afirmar cobertura global pela presença da regra nem reconstruir aplicativos fora do escopo. A adoção de uma única fonte entre todos os pacotes ainda exige reconciliação de seus builds.

**Regra principal de distribuição CentralDark — decisão CHEFE (14/12/2026):** todo produto próprio distribuído sob a identidade CentralDark, inclusive aplicações independentes, extensões, skills e plugins, instaladores, atualizações, pacotes e metadados de loja/launcher, herda este Design System e o olho ROV oficial da única fonte editável. Não impor a marca a componentes upstream sem identidade CentralDark nem alterar atribuições, temas aprovados, interfaces técnicas ou funções por motivo estético. Aplicar literalmente, gradualmente e deliberadamente a governança de [RULES](../../../RULES.md#literalmente-gradualmente-deliberadamente): inventariar consumidores reais e distinguir fonte, build, pacote, instalação e runtime; preservar cada último verde; corrigir somente divergência comprovada no owner existente, com um escritor por escopo e delta reversível. Reutilizar o gerador, testes e gates existentes, sem redesenho, biblioteca, arquitetura ou gate paralelo. Antes de promover a superfície alterada, conferir a geometria e os recursos efetivamente empacotados, testar renderização/compatibilidade e contraprovar regressões pertinentes; manter pendente o que não foi medido. Nenhuma substituição indiscriminada de ativos nem reconstrução de produtos já funcionais. O HUD e o RASTRO vigentes recebem os resultados por consumidor; não declarar cobertura ou zero regressão global por um PASS local.

**Referências visuais aprovadas pelo CHEFE (14/12/2026):** o Instalador Unificado e o Segredo Agente Remoto são testemunhas do olho ROV e da identidade oficial a herdar pelos demais produtos. Preservar suas apresentações, molduras, animações, temas e funcionalidades já aprovadas; não redesenhar nem modificar esses produtos para adequá-los a consumidores divergentes. A leitura da MAIN `3051eec64a5ed814719e4a1bc58499136ee5b870` constatou pequenas diferenças de geometria entre `apps/bootstrap-installer/src/components/brand-mark.tsx` (blob `18243bff49a7a39aaf8e16324121879c1b1e3233`) e `CentralDark-Core/apps/modulos/centraldark-halo-main/src/App.tsx` (blob `4daaee6490a969d288a7ba26e4dc3f38df089c9c`). Aprovação visual não equivale a igualdade de bytes ou unificação concluída. Reutilizar o owner `CentralDarkEye` já indicado nesta lei; qualquer reconciliação futura das diferenças deve preservar os dois resultados aprovados e exigir contraprova visual e funcional do consumidor afetado. Não criar segunda fonte editável.

```yaml
ONE_CENTRALDARK_EYE_SOURCE: true
DUPLICATE_EDITABLE_EYE_GEOMETRY: false
PRESERVE_OFFICIAL_ROV_GEOMETRY: true
EYE_SIZE_AND_MOTION_BY_CONTEXT: true
SHIELD_RESERVED_FOR_SECURITY_SEMANTICS: true
FAVICON_OFFICIAL_ROV_SOURCE: true
FAVICON_STATIC: true
FAVICON_DERIVED_GEOMETRY_VERIFICATION_REQUIRED: true
CROSS_SURFACE_CONSUMER_COVERAGE: PENDING
```

A referência documentada não comprova que outras superfícies a consumam. A cobertura e a verificação automática ficam pendentes até haver inventário e execução reais.

<!-- CENTRALDARK_VECTOR_ICON_FRAME_TOKENS_20261129 -->

### Padrão profissional de ícones, molduras e tokens — 29/11/2026

**Decisão do CHEFE:** priorizar SVG leve nos ícones, manter o acabamento visual das molduras coerente com o olho CentralDark e integrar a aparência aos tokens do Design System. Este padrão complementa a marca vetorial acima e se aplica ao ecossistema existente. Não cria nova paleta, tema, biblioteca de componentes, runtime ou owner paralelo.

#### Ícones vetoriais: qualidade e leveza

- SVG é a primeira opção para ícones de interface, marcas, estados, navegação e símbolos escaláveis. Reutilizar a biblioteca vetorial já instalada na superfície (por exemplo, `lucide-react` no Halo) ou o recurso oficial existente. Importar somente os ícones necessários; não incluir outro pacote ou toda uma coleção para um único símbolo.
- Preservar `viewBox`, proporções, geometria oficial da marca, alinhamento óptico, espessura de traço e legibilidade no tamanho real. Preferir `stroke="currentColor"` ou `fill="currentColor"` conforme o desenho. A cor semântica pertence ao componente/tema, não ao arquivo SVG.
- Evitar PNG de ícones simples, SVG convertido em imagem raster, base64 desnecessário, paths duplicados, metadados de editor e efeitos caros sem benefício medido. Reutilizar um componente/recurso vetorial comum quando o desenho se repete. Otimizar sem alterar a silhueta, o contraste ou a acessibilidade. Fotografias, texturas e outras imagens para as quais raster seja mais adequado continuam permitidas.
- Ícones decorativos não duplicam o texto para tecnologias assistivas; controles somente com ícone têm nome acessível, foco visível e área de interação adequada. Estados importantes não dependem apenas de cor, brilho ou animação.

#### Moldura de ícone: um componente visual compartilhado

Separar o desenho do ícone de sua moldura. Reusar a classe/componente de moldura do owner da superfície em cabeçalhos, marcas e cards equivalentes. Centralizar dimensões, raio, fundo, contorno, cor e alinhamento; deixar apenas ajustes de layout no consumidor. Não duplicar CSS por card nem redesenhar cada ícone para obter o mesmo acabamento.

Referência funcional: [Halo / Agente Remoto, commit 6db8a6a](https://github.com/ServerVpss/CentralDark/commit/6db8a6a7cfb1c8221ec5505b7ae30c126cbaaf8d). Em `apps/modulos/centraldark-halo-main/src/App.css`, a regra compartilhada `.agent-titlebar-icon, .brand-mark, .card-icon` reúne os três consumidores. `src/components/BridgePanel.css` conserva flex e ajustes responsivos da superfície. SVGs, handlers e estados operacionais permanecem intactos.

A referência atual no Halo é uma moldura de 38 × 38 px, raio de 11 px, contorno de 1 px, centralização por grid, fundo `oklch(0.12 0.012 260)`, cor `oklch(0.82 0.15 88)` e contorno dourado com 40% de opacidade. Os SVGs existentes dos cards são de 20 px e o olho de 25 px. São medidas do exemplo local, não novos valores universais para todos os temas, tamanhos ou dispositivos.

#### Integração aos tokens existentes

| Papel semântico | Fonte e regra |
| --- | --- |
| Cor do ícone | Token semântico de primeiro plano, destaque ou estado do tema ativo; o SVG herda `currentColor`. |
| Fundo da moldura | Token de superfície existente, reconciliado com o acabamento da pele ativa. |
| Borda da moldura | Token de contorno existente, com destaque derivado da paleta quando apropriado. |
| Raio, tamanho e espaçamento | Tokens de geometria do owner; variantes dimensionais somente quando necessárias para a ergonomia/responsividade. |
| Profundidade, brilho e foco | Utilitários de sombra/contorno já existentes (por exemplo, `shadow-3d*`, `icon-glow`, `--ring`) onde realmente disponíveis; não impor sombras ou animações novas. |
| Estado operacional | Tokens de sucesso, aviso, erro e neutro, acompanhados de texto/semântica; a aparência não simula uma conexão ou execução inexistente. |

Consultar os tokens e componentes reais antes de escrever CSS. Reutilizar `--primary`, `--foreground`, `--card`, `--border`, `--radius` e demais equivalentes do owner, respeitando a representação de valores de cada stack. Quando um papel não existir, estender o catálogo de tokens vigente e suas variantes no mesmo owner, sem nova árvore de tokens. Não presumir que esses nomes já existem em todas as superfícies.

As molduras compartilham estrutura, não uma cor fixa. Cada tema/pelé existente define seus valores semânticos. O acabamento preto/dourado aprovado como referência da superfície Halo não obriga Esmeralda, Ops ou outra pele a adotar dourado. Preservar os três temas globais registrados e os quatro IDs de pele do Cockpit como contratos distintos; não alterar a preferência salva nem criar um tema adicional. A regra Halo evoluiu em `8a2a764a9051082dd261539ef968fb1460c65990`: reusa `--gold` e `--vscode-editor-background` com fallbacks preservados, e deriva o contorno de `currentColor`. O consumo no Halo está verificado no navegador de teste; a cobertura de todos os temas e demais superfícies continua pendente.

#### Método e prova proporcional

1. Ler este owner e a skill existente `visual-design-method`; localizar os componentes, tokens e biblioteca de ícones vivos da superfície.
2. Reutilizar SVG e moldura; separar estrutura, aparência e estado; aplicar o menor delta autorizado. Evitar dependências e assets desnecessários.
3. Conferir sintaxe, build, imports e recursos gerados. Em alterações de peso/performance, medir tamanho do bundle ou dos assets antes/depois, sem alegar ganho por ser SVG apenas.
4. Conferir renderização real no tamanho de uso, contraste, alinhamento, temas afetados, teclado/foco, responsividade e redução de movimento quando pertinente. Preservar os handlers e testar os estados atingidos.
5. Registrar owner, revisão, provas e superfícies pendentes no HUD existente. `CSS_COMPILED != VISUAL_PASS`; `DOCUMENTED != IMPLEMENTED`; `UNKNOWN != PASS`.

**Rastro medido da origem deste padrão:** [PR #2172, recibo 7257167638](https://github.com/ServerVpss/CentralDark/pull/2172#issuecomment-7257167638). Na Casa, typecheck, Vite, regra CSS compilada, build Tauri, relançamento do Halo e leitura dos cards por UI Automation aprovados; Bridge permaneceu saudável. A comparação dos pixels, consumo semântico dos tokens e cobertura das demais superfícies ainda não foram comprovados. Aplicar progressivamente às áreas autorizadas, sem reescrever o ecossistema de uma vez.

```yaml
VECTOR_ICONS_PREFERRED: true
REUSE_EXISTING_ICON_LIBRARY: true
SVG_INHERITS_SEMANTIC_COLOR: true
SHARED_ICON_FRAME: true
REUSE_ACTIVE_THEME_TOKENS: true
ONE_DESIGN_SYSTEM: true
NO_PARALLEL_PALETTE: true
ACCESSIBILITY_AND_PERFORMANCE_VERIFY: true
HALO_SHARED_FRAME_CODE_BUILD_RUNTIME: PASS
HALO_PIXEL_READBACK: PENDING
HALO_THEME_TOKEN_INTEGRATION: PASS_LOCAL_EXISTING_PALETTE_ONLY
GLOBAL_CONSUMER_COVERAGE: PENDING
```

<!-- CENTRALDARK_ICON_HOVER_MOTION_20261129 -->

#### Microanimações SVG de interação — 29/11/2026

**Decisão do CHEFE:** reaproveitar o princípio visual do olho CentralDark (movimento suave da geometria vetorial, sem rasterização) nos ícones de conexão. A animação é decorativa: não comunica transmissão real, não muda estados de conexão, não chama backend, não cria novos timers nem outro motor visual. Preservar a animação e a geometria do olho existente.

Owner de referência: `apps/modulos/centraldark-halo-main/src/App.css`, commit [8a2a764](https://github.com/ServerVpss/CentralDark/commit/8a2a764a9051082dd261539ef968fb1460c65990). Mesmo componente StatusCard, mesmos SVGs Lucide e moldura compartilhada.

- Cabo: deformação suave do path do fio, com extremos fixos e retorno ao desenho original.
- Roteador: pulsação sequencial das duas ondas do sinal; corpo do equipamento intacto.
- Nuvem: deslocamento curto e escala discreta, com retorno ao repouso.
- Tokens comuns: `--cd-icon-motion-duration: 700ms`, `--cd-icon-motion-easing: ease-in-out`, `--cd-icon-motion-stagger: 120ms`. Referência local derivada da cadência do olho, não obrigação de uma duração idêntica para qualquer interação.
- Uma sequência por entrada do ponteiro no card, sem loop infinito decorativo; ativação apenas em dispositivos com hover e ponteiro fino, respeitando `prefers-reduced-motion`.
- Não transformar cards informativos em botões ou alvos de tabulação apenas pela animação. Nos controles reais, preservar foco, acessibilidade e operação por teclado. Não animar o layout ou mover a área clicável.
- Vincular animações à geometria efetivamente fornecida pela biblioteca existente e retestar na atualização de dependências. Não criar SVGs duplicados, GIFs ou bibliotecas novas para obter estes efeitos.

Provas locais: typecheck + Vite aprovados; Chromium isolado usando o CSS compilado e os três SVGs produzidos pela biblioteca instalada verificou hover 3/3, mudança real de path/opacidade/transform, dimensões 38 × 38 preservadas, retorno ao repouso 3/3 e movimento reduzido 3/3. Build Tauri offline/locked concluído; novo executável SHA-256 `489c22dabd732ffadf1675117aef657e71324c632037a92880dbabbf031ce729` relançado na Casa. Bridge manteve PID 16256 e health ok=true, engine_connected=true. A janela nativa foi identificada; a leitura dos cards por UI Automation nesta rodada não os localizou. Não confundir teste de fixture e janela aberta com inspeção visual de hover no WebView nativo.

```yaml
SVG_HOVER_FIXTURE: PASS_3_OF_3
REDUCED_MOTION_FIXTURE: PASS_3_OF_3
NATIVE_BUILD: PASS
NATIVE_WINDOW_RELAUNCHED: PASS
BRIDGE_PRESERVED: PASS
NATIVE_HOVER_VISUAL_READBACK: PENDING
GLOBAL_THEME_COVERAGE: PENDING
```


---

## Text Shimmer — brilho nas letras

**Decisão do CHEFE — 01/01/2027:** cristalizar a demonstração original aprovada no chat como receita visual reutilizável no Design System CentralDark e no fork comercial CentralDark Desktop Commander MCP. Os pedidos “brilho nas letras”, “efeito que brilha”, “brilho do nosso Design System”, “brilho nas letras do Remote/Commander” e `TextShimmer` devem recuperar esta receita, sem reinventar o efeito.

**Nome técnico:** CSS Text Shimmer Effect — Animated Linear Gradient + Background Clip Text + Keyframe Animation. Brilho estreito que atravessa apenas os glifos, sem animar o fundo do card, sem deslocar o layout e sem bibliotecas ou JavaScript para a animação. A origem é o exemplo CSS produzido e aprovado nesta conversa, não o código interno do ChatGPT.

### Fixture original de referência (não modificar os valores)

```html
<div class="demo">
  <div class="shimmer">Estou pensando...</div>
  <div class="shimmer delay">Analisando as informações...</div>
  <div class="shimmer delay2">Preparando a resposta...</div>
</div>
```

```css
.demo{padding:24px 18px;display:flex;flex-direction:column;gap:20px;font-family:system-ui,sans-serif;--base:#85858d;--shine:#25252b}
.shimmer{font-size:17px;font-weight:500;width:max-content;max-width:100%;color:var(--base);background:linear-gradient(105deg,var(--base) 38%,var(--shine) 49%,var(--base) 60%);background-size:250% 100%;background-clip:text;-webkit-background-clip:text;-webkit-text-fill-color:transparent;animation:shimmer 2.6s linear infinite}
.delay{animation-delay:.25s}.delay2{animation-delay:.5s}
@keyframes shimmer{from{background-position:150% 0}to{background-position:-100% 0}}
@media(prefers-color-scheme:dark){.demo{--base:#777780;--shine:#ffffff}}
@media(prefers-reduced-motion:reduce){.shimmer{animation:none;background-position:50% 0}}
```

**Contrato visual:** 105deg; stops 38% / 49% / 60%; background-size 250% 100%; percurso 150% 0 → -100% 0; 2.6s linear infinite; delays opcionais .25s e .5s. Fonte de referência system-ui, 17px, peso 500. No tema escuro, base #777780 e faixa branca #ffffff; no claro, base #85858d e faixa escura #25252b. Movimento reduzido: animation:none, posição 50% 0. O wrapper e as três linhas formam a bancada visual, não exigem que a aplicação replique seu layout.

### Método de aplicação e aceite

1. Recuperar este contrato e o owner visual/tema ativo do aplicativo; localizar o componente e os tokens existentes. Reusar antes de criar. O componente/utility reutilizável pode se chamar `TextShimmer`; não criar outro design system, engine ou biblioteca.
2. Para reprodução idêntica, usar os valores da fixture, inclusive o gradiente, duração, easing, largura e direção. Se a pele ativa exigir adaptação de cores ou tipografia, manter a fixture intocada, documentar o delta e não apresentar a adaptação como reprodução 100% idêntica. Escopar classes e variáveis ao componente; não redefinir a paleta global.
3. Ativar a animação somente enquanto o estado real do agente/operação estiver ativo (pensando, analisando, executando, processando); retirar a classe ou a animação em repouso, conclusão, erro e cancelamento. Não inferir atividade, progresso ou autorização a partir da animação. Respeitar o tema ativo, acessibilidade, contraste e `prefers-reduced-motion`; preservar texto legível quando o movimento estiver reduzido ou o recorte de texto não for suportado. Não anunciar cada frame a leitores de tela.
4. A regra de movimento infinito é específica para este indicador temporal de atividade real; não altera as proibições existentes de loops decorativos em outros componentes.
5. Provar no alvo real: brilho atravessa somente as letras; mesma cadência/gradiente da fixture; dimensões sem deslocamento; ausência de animação no estado inativo; temas claro/escuro e reduced-motion; verificar a superfície afetada sem alterar auth, MCP, dados, rotas ou outros componentes. Comparar a receita com a fixture antes de declarar paridade.

### Referências técnicas

- [MDN — linear-gradient](https://developer.mozilla.org/en-US/docs/Web/CSS/gradient/linear-gradient)
- [MDN — background-clip](https://developer.mozilla.org/en-US/docs/Web/CSS/background-clip)
- [MDN — background-position](https://developer.mozilla.org/en-US/docs/Web/CSS/background-position)
- [MDN — background-size](https://developer.mozilla.org/en-US/docs/Web/CSS/background-size)
- [MDN — animation](https://developer.mozilla.org/en-US/docs/Web/CSS/animation)
- [MDN — @keyframes](https://developer.mozilla.org/en-US/docs/Web/CSS/@keyframes)
- [MDN — prefers-color-scheme](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-color-scheme)
- [MDN — prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)

**Limite da etapa:** receita e decisão documentadas; implementação nos componentes, build, deploy e paridade em runtime ainda dependem de teste no alvo. Não alterar o site/instalação atual por esta cristalização.

**Owner transversal:** este documento; [Visual Design Method](https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/.agents/skills/visual-design-method/SKILL.md). Consumo no fork comercial: [web/README.md](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/blob/main/web/README.md#text-shimmer--brilho-nas-letras).

<!-- #OBSERVACOES#
@owner: Design System CentralDark 
@doc_ref: CentralDark-Core/docs/CONSCIENCIA/ARQUITETURA/DESIGN-SISTEMA.md
@last_updated: 2027-01-01
@escopo: registro documental de Text Shimmer aprovado pelo CHEFE; sem alteração de runtime
@implementado: fixture original HTML/CSS, aliases, referências, método de reuso
@pendente: consumo pelo componente e prova visual no alvo quando solicitado
-->

### Seamless Continuous Text Shimmer — variante aprovada (01/01/2027)

**Decisão do CHEFE às 01h55 (Bahia):** “agora sim” e salvar o método no Design System. Manter a fixture original acima byte a byte. A variante não substitui o indicador temporal de atividade nem abre exceção geral a animações decorativas: foi aprovada para os textos secundários selecionados do portal de conta do Commander. Recuperar esta variante quando o pedido for brilho contínuo sem intervalo, com a faixa atravessando o texto da esquerda para a direita.

Implementação de referência no consumidor homologado:

```css
.cd-text-shimmer { --text-shimmer-base:#777780; --text-shimmer-shine:#ffffff; width:max-content; max-width:100%; }
.cd-account[data-appearance="light"] .cd-text-shimmer { --text-shimmer-base:#85858d; --text-shimmer-shine:#25252b; }
@supports (background-clip:text) or (-webkit-background-clip:text) {
  .cd-text-shimmer { background:linear-gradient(105deg,var(--text-shimmer-base) 38%,var(--text-shimmer-shine) 49%,var(--text-shimmer-base) 60%); background-size:80% 100%; background-repeat:repeat-x; background-clip:text; -webkit-background-clip:text; background-position:0 0; animation:cd-text-shimmer 2.6s linear infinite; }
  @keyframes cd-text-shimmer { from { color:transparent; -webkit-text-fill-color:transparent; background-position:0 0; } to { color:transparent; -webkit-text-fill-color:transparent; background-position:400% 0; } }
  @media (prefers-reduced-motion:reduce) { .cd-text-shimmer { animation:none; background-position:50% 0; } }
}
```

- A faixa repete horizontalmente com largura de 80% da caixa de pintura. O espaço livre é 20%; mudar a posição de 0% para 400% move +80% da caixa, exatamente um período, da esquerda para a direita. Preserva o gradiente de 105°, stops 38/49/60, cores e 2,6 s lineares. Não usar múltiplas faixas estreitas nem inverter o sentido como substituto do efeito aprovado.
- Usar a fixture original para reproduzir o indicador de atividade real conforme seu contrato. Usar a variante contínua somente nos textos explicitamente autorizados: “Sessão autenticada” no rodapé, “Última conexão” com data válida (online ou offline), descrição do Perfil, rótulo do provedor autenticado, descrição de Alterar senha e de Aparência. “Última conexão não comprovada” permanece estático. Não animar o e-mail, nome do dispositivo, títulos, botões, estados desconhecidos ou todos os parágrafos por seleção global. A animação é decoração nestes textos; não comprova presença, processamento, atualização, autorização ou saúde.
- Herdar a tipografia e o espaçamento originais, inclusive 12 px para timestamp/provedor e 14 px para descrições dos cards no consumidor. O tamanho 17 px e o wrapper da demonstração original não devem ser impostos ao layout. Preservar quebra de linha, contraste e leitura por tecnologia assistiva; sem recorte de texto ou com movimento reduzido, manter a cor original estática e legível.
- Nas atualizações de dados da mesma conta, preservar nós estáveis (chave do dispositivo) e o último conjunto verificado enquanto a consulta estiver pendente, com rótulo explícito “Atualizando… Últimos dados verificados”; o brilho não reinicia por remount periódico. Erro invalida o conjunto exibido e mostra estado desconhecido; troca de titular invalida a visualização anterior. Não criar GET adicional, loop, cache de autorização ou mudança no backend para sustentar efeito visual.

**Prova e limite desta variante:** Chrome, ensaio de 13 quadros: 13/13 com brilho no rodapé e no texto quebrado em claro e escuro; a receita anterior obteve 6/13 no ensaio comparado. Quadros de 0 e 2600 ms iguais no período fechado. A diferença raster de 2599 para 0 ms foi de 47–116 pixels acima do limiar 5 (subpixel); não declarar igualdade de todos os quadros adjacentes nem generalizar a qualquer tamanho/fonte. O CHEFE aprovou a reprodução visual às 01h55. Fonte exata: [styles.css](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/blob/45dd6d85f021b566226e055fb5948ff9d0976f0d/web/src/styles.css#L165-L172), [account.tsx](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/blob/45dd6d85f021b566226e055fb5948ff9d0976f0d/web/src/routes/account.tsx) e [README do consumidor](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/blob/45dd6d85f021b566226e055fb5948ff9d0976f0d/web/README.md#text-shimmer--brilho-nas-letras). Identificador SHA-256 da release pública informada: `b79ece69d4cb9d9f734bddd2018918df333a7fd9f5f727680e44f48ced1f0d04`. Sem mudanças de backend neste refinamento.

### Preferências recentes do portal Commander — dispositivos, botões e integrações (01/01/2027)

**Decisão do CHEFE às 01h56 (Bahia):** preservar também os botões e últimas preferências visuais aprovadas na mesma receita do Design System, sem copiar arquitetura de terceiros. O consumidor comprovado é o portal Commander `/conta#dispositivos`, não uma nova paleta ou regra de negócio para todos os projetos.

- **Botões:** “Adicionar dispositivo” primário âmbar do tema ativo, com `Plus`, fora e antes do card de dispositivos. Dentro do card, “Atualizar” outline neutro com `RefreshCw` de 15 px; gira 0→360° em .85 s ease-in-out ao hover/foco/active habilitados e .85 s linear infinito somente com `data-refreshing="true"` durante consulta real, nunca em idle ou relação a erro. Movimento reduzido desliga rotação. “Revogar todos”, “Revogar” e “Remover vínculo” outline destrutivo (texto misturado 72% destructive + foreground, borda 45% destructive, hover fundo 11% destructive), “Reconectar” outline neutro. Controles internos 28 px de altura, padding horizontal 9 px, fonte 12 px e gap 8 px; preservar botão, efeito, autorização e significado.
- **Confirmação destrutiva:** dialog nativo do próprio Design System, não `window.confirm`: largura min(460 px, 100% − 32 px), backdrop preto .64, card com título e consequência, ShieldCheck 46×46 px no símbolo, foco inicial em Cancelar, Esc não faz POST. Identificar o dispositivo com nome/sufixo ou quantidade de vínculos; revalidar titular e seleção, confirmação única; revogar e remover requer novo pareamento. Se resposta incerta, não repetir automaticamente: atualizar e verificar. Reutilizar a rota, sessão e modal existentes, sem regras de acesso novas.
- **Dispositivos:** cards com `--radius-xl` (16 px na pele de referência), `--card`, borda de `--border` e contorno interno sutil de 1 px com 45% de border. Card dispositivos padding 15/22/8 px; título 14 px 700, controles alinhados e com wrap. Linha flex min-height 60 px, padding vertical 11 px, separador de 1 px, gap 8/12 px; nome 13 px 600, timestamp 12 px recuado 18 px; ponto circular 8×8 px junto ao nome, gap 10 px. Cápsula de status min-height 24 px, padding 3/9 px, radius 8 px, fonte 12 px. Online real: `--neon-green`, fundo 12% verde e pulso do anel 1.9 s ease-out (inset −3 px, escala .8→1.55, opacidade .55→0 até 75%); offline real: ponto `--destructive` e cápsula vermelha de fundo 10%, sem pulso; UNKNOWN: cor muted, sem pulso. Redução de movimento retira o anel animado. Não inferir estado pelo efeito, não inventar dispositivo/contagem; manter nome e sufixo de vínculos distintos.
- **Integrações:** card “Onde você usa” com padding 20/22 px e mesmo contorno interno. Oito clientes: ChatGPT, Hermes, Claude, Codex, Gemini, Lovable, Muse e Qualquer cliente MCP. SVGs locais genuínos e procedência em [SOURCES.md](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/blob/45dd6d85f021b566226e055fb5948ff9d0976f0d/web/public/icons/clients/SOURCES.md), sem buscar ativos em runtime. Tiles 36×36 px (32×32 no mobile), raio 9 px, imagem real contida em 23×23 px; superfícies de marca quando adequadas (OpenAI #74aa9c, Claude #d97757, Gemini/Lovable/Muse branco). Linha `details/summary` nativa min-height 68 px, gap 11 px, padding vertical 12 px, sem separadores, texto 14/12 px e ação “Configurar” `--neon-blue` (MCP genérico muted; tema claro mistura com foreground). Hover 50% surface-2, 160 ms; foco outline 2 px azul, offset 3 px; chevron gira 180° quando aberto. Preservar nomes oficiais, conteúdo expansível, endpoint e autorização; não inventar links de integração.
- **Responsividade:** preservar sidebar desktop. Em <=850 px, cabeçalho de 60 px com marca própria e botão hamburger/fechar de 40×40 px; menu da mesma navegação abre sobre o conteúdo (absolute, `aria-expanded`, foco e Escape). Sem barra horizontal ou breadcrumb desktop nesse modo. Grade explícita `grid-template-columns:minmax(0,1fr); grid-template-rows:60px auto; align-content:start` elimina a linha auto esticada; conteúdo inicia com padding top 25 px (sem área vazia dependente da altura da janela). Em <=540 px, gutters 18 px, card geral padding 17 px, dispositivos 13/15/6 px, identidade em largura integral e ações/cápsula com wrap; redução de movimento preservada. Critério de reuso: testar 320/520/570/827/1280 px (incluindo viewport alto) sem overflow, corte ou perda de controles, desktop inalterado.
- Reutilizar os tokens, classes e componentes da aplicação em vez de espalhar estilos ou criar um segundo Design System. Conferir o resultado no consumidor e registrar a evidência real; esta página não declara a mesma paridade em todos os runtimes. Por desenho, não muda backend, pareamento, identidade, acesso nem autorização.

**Fonte canônica de consumo:** [portal Commander, CSS no commit 45dd6d85](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/blob/45dd6d85f021b566226e055fb5948ff9d0976f0d/web/src/styles.css#L199-L324), [componentes e ações no mesmo commit](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/blob/45dd6d85f021b566226e055fb5948ff9d0976f0d/web/src/routes/account.tsx#L80-L174) e [documentação do consumidor](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/blob/45dd6d85f021b566226e055fb5948ff9d0976f0d/web/README.md). A fonte única de reuso transversal permanece este Design System; os links registram a implementação comprovada, não uma segunda arquitetura.

#### Complemento móvel comprovado — gaveta de navegação e botão animado (01/01/2027)

Atualização da receita anterior: o menu móvel do Commander passou de painel absoluto para gaveta lateral animada, sem mudar os itens, a ordem da navegação ou a barra de desktop. Reutilizar o componente e os tokens existentes; não adicionar biblioteca de animação, novo menu, rota ou mecanismo de acesso.

- **Estrutura responsiva:** somente em `max-width:850px`, manter o cabeçalho de 60 px, botão de 40 × 40 px e grade explícita `60px auto` com `align-content:start`. A gaveta está em `position:fixed`, fora do fluxo, sem deslocar título, card ou conteúdo; topo 61 px, largura `min(340px, calc(100% - 24px))`, altura máxima `calc(100dvh - 73px)`, scroll vertical interno e `overscroll-behavior:contain`. Padding 8 px. A barra de desktop permanece como antes; ao sair do breakpoint móvel, fechar o estado da gaveta.
- **Botão hamburger:** glifo decorativo de 20 × 20 px, três segmentos CSS nativos de 18 × 2 px, raio 2 px, cor `currentColor`, origem no centro. Fechado: segmento superior em −6 px, centro visível, inferior em +6 px. Aberto: superior gira 45°, inferior −45°, centro perde opacidade e reduz X a .4; o mesmo botão vira X sem trocar de ícone. Transições de transform e opacidade em **280 ms**, `cubic-bezier(.22,1,.36,1)`. Não animar tamanho, margens ou a grade da página.
- **Gaveta:** fechada em `translateX(calc(-100% - 16px))`, opacidade 0, `visibility:hidden`, sem eventos de ponteiro. Abertura em `translateX(12px)`, opacidade 1, visível, eventos habilitados; transform/opacidade com os mesmos 280 ms e curva. No fechamento, atrasar apenas visibility por 280 ms; na abertura, retirar o atraso. A camada de fundo fixa cobre a tela, preto com alfa .44, z-index 9, transição de opacidade igual, sem interceptar eventos quando fechada. Cabeçalho z-index 10, gaveta z-index 2 dentro dele. Não animar `display` nem desmontar a navegação para simular o movimento.
- **Controle real e acessibilidade:** botão nativo com `aria-expanded`, `aria-controls` e nome “Abrir menu”/“Fechar menu”; glifo e camada de fundo decorativos com `aria-hidden`. A navegação móvel fechada recebe `inert` para não aceitar foco indevido. O botão, clique fora, seleção de item e mudança de hash fecham a gaveta; Escape fecha e devolve o foco ao botão. Preservar `aria-current`, navegação por link e autorização real de Administração. O callback da mídia e os eventos são removidos ao desmontar. Não tratar este menu de navegação como confirmação destrutiva.
- **Movimento reduzido:** em `prefers-reduced-motion:reduce`, desativar as transições de gaveta, camada de fundo e segmentos; o estado visual e funcional continua correto sem animação. Conferir abertura/fechamento, foco, seleção, Escape, clique fora, mudança de largura, scroll e ausência de deslocamento do conteúdo; usar os critérios responsivos já definidos acima. Não atribuir indicação de atividade a esta animação decorativa.

**Evidência e fonte de reuso:** [delta da gaveta no Commander c7fa23f](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/commit/c7fa23f38e155e5e803d9c31c8fbe3472a0f1864), preservado na [implementação final CSS](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/blob/25ed9a9c70a3719b82334837658b2bbbf45f9ea8/web/src/styles.css#L392-L451) e [controle JSX](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/blob/25ed9a9c70a3719b82334837658b2bbbf45f9ea8/web/src/routes/account.tsx#L337-L449). Contraprova independente Chrome: 58/58 normal e 55/55 com movimento reduzido; gate final do Build Watch 52 testes aprovados. Readback público de `/conta` e marcador de versão: `450ccf053d326bcf95ee5095ffa7e75a34576ebc895d9999af3ba9a109513942`, ativos `/assets/index-C2hxrx1o.js` e `/assets/index-CbjnBTPL.css`. Esta evidência identifica o consumidor real e os testes desta receita; não declara aprovação visual de todas as superfícies, nem modifica o motor ou o backend.
