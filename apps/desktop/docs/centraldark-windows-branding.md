# Identidade visível do Windows

## #OBSERVACOES#

- Owner: /root/test_review; aplicação e validação nativas: /root.
- Doc_ref: apps/desktop/docs/centraldark-windows-branding.md.
- Data UTC: 2026-12-22.
- Escopo: título das janelas principais, de conversa e de navegador do app; tray; nome visível do pacote Windows; ícones originais M1.
- Efeito esperado: a identidade visível é **CENTRAL DARK**. HUD e títulos contextuais auxiliares não fazem parte deste delta.

## Donos e comportamento

`index.html` fornece o título inicial do renderer. O Electron nativo não usa o instalador de títulos de abas do navegador: `tabTitleStatus` é uma capacidade exclusiva do host browser. O título antigo do HTML podia substituir a opção de título do BrowserWindow.

`electron/app-window-title.ts` fixa a legenda nativa das janelas Windows registradas pelo main. A guarda cancela somente a troca automática da legenda por `page-title-updated`. Ela não remove ouvintes e não altera `document.title`; o pedido nativo de Recarregar da página de falha continua chegando ao main.

`electron/main.ts` usa novamente `appIconCandidates` sem o PNG que precedia o ICO. A ordem nativa permanece: `resources/icon.ico`, `assets/icon.ico`, depois PNGs decodificáveis. A prova de decodificação e o fallback continuam no helper existente.

`electron/minimize-to-tray.ts` usa CENTRAL DARK no tooltip e nos comandos Abrir/Sair. Os callbacks, a confirmação de trabalho em andamento e o comportamento de minimizar/restaurar não mudam.

`electron-builder.config.cjs` separa o nome visível do Windows da identidade de instalação, seguindo a separação já presente no M1. `productName` só muda para o alvo Windows; `msix.displayName` nomeia o pacote e o atalho do menu Iniciar. O alvo atual é MSIX, sem `shortcutName` NSIS. `scripts/set-exe-identity.mjs` grava ProductName e FileDescription como CENTRAL DARK no PE pelo hook existente. O nome interno do executável permanece no contrato nativo, consumido por atualização, rollback e assinatura.

## Identidade e estado preservados

`package.json`, `product-identity.cjs`, `product-identity.d.cts`, `electron/product-identity.ts` e `update-feed.cjs` permanecem sem alteração. O nome interno do pacote, appId/AUMID, nomes de executável e artefato, protocolos, perfis, userData, canais e feeds continuam nos contratos anteriores. `extraMetadata` e `app.setName(APP_NAME)` permanecem intactos. Nenhum novo caminho de perfil é criado por este delta.

A matriz de teste de identidade cobre pacote estável, canary e commit: nome visível novo, metadados de bootstrap anteriores, filename nativo e canais anteriores. Um build futuro ainda deve conferir o package.json efetivamente empacotado dentro do app.asar; configuração e teste unitário não substituem esse recibo.

## Proveniência dos ícones

Fonte original M1: `F:\.tmp\cd-upstream-olympus-nejeg4w2\olympus-guard-fixture\apps\desktop`.

- ICO: `assets/icon.ico`, SHA-256 `56760507780257bd8e3e604d3db50d9aaa55284f3ae88668834717ef90f114c7`, 42.732 bytes, sete frames de 16 a 256 pixels.
- O frame PNG de 256 pixels foi extraído sem redesenho para revisão; SHA-256 `215ebcd5d823fb652a8582215f600801aa9aa81414fc2648120c376fe385b67a`. A revisão visual confirmou o olho dourado estático.
- Os PNGs de `assets/appx` são copiados byte a byte do conjunto M1 usado pelo empacotamento MSIX. O favicon/fallback `public/apple-touch-icon.png` também vem dessa fonte.
- O main compilado M1 `electron-chunk-main-F4F2G6PU.mjs`, SHA-256 `ca91db0ae09a964e230fcc3fb0d2aae0b13a5a000f41abb3228d9d815cb32b25`, chama diretamente a escada nativa de ícones; não contém o prepend `centraldark.png`. A distribuição Electron M1 consultada não tem `resources/icon.ico`; o primeiro candidato existente é o ICO de assets. Isso é prova de fonte e seleção de candidatos, sem alegar leitura do ícone de uma janela M1 viva.

## Aceite e recibos

O stage guarda base/final SHA-256 por arquivo, origem dos assets e invariantes dos arquivos de identidade. Preparação não é aplicação, build, teste nativo ou prova de janela.

Gates para a aplicação: typecheck nativo; suíte focal completa de título/ícone/tray/identidade/PE/reload; build nativo pelo runner existente; abertura e reload com leitura real de título, ícone e perfil. O recibo operacional contém os resultados medidos e os limites de empacotamento.

## Windows: single native outer frame

#OBSERVACOES# owner: native window chrome; data_utc: 2026-12-22.
The Windows BrowserWindow keeps hidden title bar, no native controls overlay,
WS_THICKFRAME and native rounded corners. Electron accentColor follows the
existing titlebar-theme background, including live theme changes. The Portal
shell removes its duplicate outer border/highlight and aligns the existing
48 px caption controls to the top/right edge. Native resize, drag/no-drag,
CENTRAL DARK, the approved M1 ICO and sidebar/resizer preferences are preserved.
Source: https://www.electronjs.org/docs/latest/api/browser-window#setaccentcoloraccentcolor
Compilation/restart receipts are stored with the existing HERMES-CORE checkpoint;
this change does not add a test suite or a second window-chrome owner.
