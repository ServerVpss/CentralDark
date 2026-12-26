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

## Geração nativa: identidade Windows estável

#OBSERVACOES# @owner: scripts/generate_icons.py + apps/desktop/docs/centraldark-windows-branding.md
- Data UTC: 2026-12-26. PR de referência: #2332 (Repository guards, etapa de ícones).
- A comparação do CI Linux apontou 64 arquivos: ICO, 62 PNGs MSIX e apple-touch-icon. Todos correspondem, byte a byte, aos originais M1 já aprovados acima.
- Os originais independentes agora são entradas em `assets/centraldark-windows/`. O mesmo gerador nativo usa essas entradas para os 64 alvos estáveis. A falta de uma entrada ou divergência de saída reprova a verificação; não usa a própria saída como fonte. Não redesenha a marca, não muda os demais alvos, e mantém a renderização nativa canary/commit.
- Bancada Casa: dependências iguais ao lock (Pillow 13.0.0, resvg-py 0.5.0, defusedxml 0.7.1); 99/99 alvos gerados e verificados, geração repetida idêntica, 64/64 bytes M1 preservados, geração com saída separada e canal commit testados. Duas diferenças locais de cinco pixels em art-light não aparecem na lista de falhas do CI Linux e ficam fora do delta. Verificação do próximo CI real permanece pendente.


```yaml
MISSION_ID: "CD-ICONS-M1-20261226"
CHECKPOINT_ID: "CD-DESKTOP-WINDOWS-BRANDING"
DELTA_ID: "D01-NATIVE-GENERATION"
FINDING_ID: "F01-STABLE-M1-DRIFT"
DATA_ISO: "2026-12-26T03:10:52.467709+00:00"
AGENTE: "ChatGPT / GH Casa"
OWNER: "scripts/generate_icons.py; apps/desktop/docs/centraldark-windows-branding.md"
REPO: "ServerVpss/CentralDark"
BRANCH: "main"
MAIN_SHA: "a913fab53180533026ed2a83618bf5b3dca723cd"
HEAD_SHA: "a913fab53180533026ed2a83618bf5b3dca723cd"
BLOB_SHA: "ca988be745f66959bca6804c85b364804f29e228"
ARQUIVO: "scripts/generate_icons.py"
LINHA: "908"
DESCOBERTA: "CI #2332 lista 64 icones Windows diferentes apos gerar; M1 aprovado contem olho dourado."
HIPOTESE: "Separar originais M1 de saidas geradas preserva a identidade sem enfraquecer a comparacao."
CAUSA: "Gerador nativo renderizava a personagem Hermes no lugar das 64 saidas Windows M1."
BASELINE_T0: "MAIN a913fab53180533026ed2a83618bf5b3dca723cd; CI Linux 64 arquivos divergentes; Casa reproduziu os 64 e duas variacoes locais de 5 pixels em art-light."
MENOR_DELTA: "Usar 64 originais M1 independentes (bytes ja aprovados) como entradas do mesmo gerador para alvos estaveis. Preservar geracao nativa canary/commit e outros alvos."
TESTE: "Casa PID 4436: pytest 27 passed; 99/99 gerar e --check exit 0; repeticao byte-exata; --source/--out separado; commit flavor exit 0."
RESULTADO_T1: "64/64 originais M1 conferidos; nenhuma saida versionada alterada; dois art-light fora do delta Linux."
CONTRAPROVA: "Teste de saida corrompida reprova e regenera; ausencia de original falha; gerador nativo permanece nos outros alvos; fonte M1 independente da saida."
EVIDENCIA_SHA256: "353631d3355da189e4a9d94b8d71105aa04fe4ebf8d4c749aa2b4590802ceef3"
RECIBO: "https://github.com/ServerVpss/CentralDark/blob/a913fab53180533026ed2a83618bf5b3dca723cd/scripts/generate_icons.py#L908"
STATUS: "PASS_TESTE_LOCAL; PENDENTE_CI_LINUX"
DEPENDENCIAS: "M1 documentado; Pillow 13.0.0; resvg-py 0.5.0; defusedxml 0.7.1; guards intactos."
ULTIMO_PASS: "27 testes PASS; 99 alvos estruturais PASS; 64 originais M1 byte-exatos."
NEXT_CURSOR: "Publicar delta aprovado na MAIN e conferir Repository guards etapa 42 no CI real. Outras tres falhas permanecem separadas."
FIXED_POINT: "PENDENTE: CI remoto apos correcao nao medido."
```
