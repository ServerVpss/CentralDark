# Instalador — Segredo Agente Remoto

Owner: módulo `segredo-agente-remoto`. Uma interface de instalação, um motor NSIS e uma instalação canônica. O executável do agente continua `SegredoAgenteRemoto.exe`, identidade `com.centraldark.halo`. O instalador é uma ferramenta transitória, não um novo agente/serviço.

## Arquitetura visual aprovada

A casca React/Tauri 2 deriva do Instalador Unificado, revisão [155d6511](https://github.com/ServerVpss/CentralDark/tree/155d65110916ea722a399c0ab639f98e45bd0014/apps/bootstrap-installer). Reutiliza moldura preta, contorno dourado, barra de 48 px, controles de janela nativos Tauri, fechar vermelho, conteúdo em PT-BR, identidade ROV e o ícone original. Não importar Hermes, Forja, notícias ou catálogo de releases. A animação central preserva a geometria do BrandMark (`18243bff`), CSS (`923f203d`), mira 4200 ms, pupila 2600 ms, brilho 2200 ms e piscada 5200 ms em grupo SVG independente. Ícone compacto da barra estático. Respeitar redução de movimento e cores forçadas. Não redesenhar o restante para ajustar uma animação.

## Fluxo funcional desta revisão

`ui/` contém a interface aprovada. `src-tauri/main.rs` é o ponto de entrada local, compilado pelo crate existente. `src-tauri/tauri.conf.json` fica no diretório canônico próprio: Tauri codegen resolve configuração pelo diretório pai. Não misturar com a configuração do agente.

A tela moderna reúne boas-vindas, escopo e confirmação. O botão Instalar chama uma operação local tipada que extrai apenas o NSIS validado e incorporado ao executável. O assistente NSIS original **continua interativo** na etapa final: confirma escopo, caminho, manutenção e permissões; Windows mantém UAC. Não se usa /S, /P, /UPDATE ou autoelevação, não há execução arbitrária nem pareamento automático. Cancelamento e erro permanecem visíveis. A conclusão do processo não comprova instalação nem reconhecimento do dispositivo.

## Compilação na Casa

Usar a bancada Windows existente, Developer PowerShell 7 do Visual Studio, dependências JS/Rust travadas e cache Cargo já verificado do agente. Pré-requisito: pacote NSIS gerado pela receita nativa do módulo (`scripts/release/package-windows.ps1`) e seu recibo de conteúdo validado, ambos da mesma versão do instalador. Não incorporar um pacote antigo, dados de sessão, tokens, arquivos privados ou binários sem origem verificada. Reaproveitar o pacote validado quando o delta for apenas visual. Com `CARGO_TARGET_DIR` configurado para a bancada existente e ferramentas do módulo disponíveis:

```powershell
pwsh -NoProfile -File .\instalador\build.ps1 -ValidatedZip <caminho-do-zip-validado> -OpenPreview
```

O script confere recibo/hash, compila TypeScript/Vite, cria um bin temporário no crate existente, compila Rust/Tauri offline/locked, verifica o NSIS incorporado byte a byte, emite um único EXE de distribuição e recibo em `instalador/dist/`. Remove o shim e o payload temporário. Guarda log em `.work` para reconciliação; após conferência, remover apenas os artefatos temporários dessa rodada antes de outra compilação. `-OpenPreview` abre o instalador real após a validação, sem clicar Instalar. Nunca substituir a instalação ativa na validação visual. O invólucro Tauri exige WebView2 instalado; em Windows sem WebView2, utilizar o NSIS original validado para instalar a dependência pelo fluxo nativo. Não declarar publicação comercial assinada quando o Authenticode estiver ausente.

## Aceite em outro computador

1. Confirmar Windows x64 e identidade/hash do EXE; abrir, conferir olho animado e avançar.
2. Selecionar escopo e confirmar a instalação no assistente nativo; manter dados se for atualização. Não criar duas instalações.
3. Abrir o agente instalado; autenticar pela interface oficial, autorizar o novo dispositivo e conferir seu nome e estado na conta correta. O novo PC deve aparecer com identidade própria, sem copiar sessão da Casa.
4. Testar uma leitura permitida e a operação de processos conforme autorização do novo dispositivo. Registrar resultado real; não declarar funcionamento remoto sem prova.

Esta pasta contém fonte e receita, não binários de release nem credenciais. O pacote de teste é validado separadamente. Preservar zero regressão.
