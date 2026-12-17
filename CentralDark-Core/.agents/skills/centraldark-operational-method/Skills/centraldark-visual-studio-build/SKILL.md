---
name: centraldark-visual-studio-build
description: Operar Visual Studio e VS Code, localizar codigo, compilar, testar e depurar; para bancada VS Code e Storybook, reutilizar o setor vscode/ do Segredo Agente Remoto e o builder nativo do projeto.
---

# CentralDark · Visual Studio Build

Uma receita operacional filha da Skill Mãe, para reutilizar o Visual Studio instalado na Casa. Os seis nomes abaixo são intenções operacionais, não ferramentas MCP novas. Usar `terminal`, `search_files`, `read_file`, `patch` e a rota visual autorizada já disponível; não criar outro motor, extensão, catálogo ou servidor.

## VS Code - cooperacao com Segredo Agente Remoto

Para intencao de programacao na bancada VS Code, carregar [setor VS Code](../segredo-agente-remoto/vscode/README.md), owner da operacao de interface e do consumo do mapa nativo. Em pacote portatil sem a skill irma, resolver esse caminho na MAIN apos BOOT/LEIA; se a fonte faltar, declarar PENDENTE, sem inventar comandos. Esta skill permanece owner das receitas de localizar funcao, buscar referencias, diagnosticar, compilar e testar. Nao criar outro catalogo ou executor.

- Confirmar a janela, workspace, host, shell e cwd. Reusar terminal/sessao existente e distinguir Hermes Windows da Casa (SSH `contabo`) do terminal Linux remoto. Uma lista de IDs e PIDs nao prova execucao nem estado do agente.
- Usar comandos nativos autorizados ou ferramentas de arquivo/terminal no host correto; preservar os builders do projeto. Em Storybook, localizar story/importPath, componente e i18n/estilo reais, editar o menor delta em DEV, salvar, verificar HMR/render e executar os testes pertinentes. Controls sozinho nao grava codigo.
- Registrar separadamente mapa atual, acao, teste, contraprova e efeito; nao confundir HTTP 200, build, merge, deploy ou aceite visual. Reusar `ONE_WRITER_PER_SCOPE`. Preservar Visual Studio/MSBuild para o seu escopo nativo; nao exigir MSBuild para projetos web/Linux.

## Pré-requisitos e escolha do caminho

1. Recuperar a missão, o owner, o checkpoint e a receita anterior. No repositório oficial, seguir `../../SKILL.md`, `../centraldark-builder-destop/SKILL.md` (Code-OSS/node-gyp) e `../centraldark-hermes-visual-computer-use/SKILL.md` (rota visual). Em uma cópia portátil, resolver esses mesmos owners na main canônica, sem duplicá-los.
2. Identificar workspace, HEAD, arquivos alterados, linguagem, solução/projeto, configuração, arquitetura, builder existente, instância do Visual Studio e processo responsável. Não iniciar um segundo build sobre os mesmos outputs. Não retomar a sessão errada; preservar GOAL e checkpoints.
3. Usar Visual Studio para C/C++, C#, .NET, WinUI, MSBuild e componentes nativos. Para TypeScript/React/Electron, Python, Rust/Tauri e Linux/VPS, preservar os builders, testes e depuradores nativos existentes. Usar MSVC como dependência quando exigido, não substituir o restante da cadeia.
4. Se houver Visual Studio aberto no projeto correto, usar seu Developer PowerShell ou terminal existente. Se não houver, usar o terminal Windows e inicializar a instalação correta. Não instalar workloads, reparar componentes, reiniciar processos, limpar caches ou alterar o PATH global sem necessidade e autorização do escopo.

### Identificar a janela e o terminal sem mudar a área de trabalho

Quando o pedido for só identificar o que está aberto, enumere as janelas pela rota visual autorizada e selecione a instância viva pelo título, pela solução e pelo controle do terminal. Leia a árvore de acessibilidade e capture apenas a janela, quando necessário, sem ativá-la. Não clique, não cole, não envie teclas, não minimize nem redimensione. Se a única rota de inspeção tomar o foco, informe o limite em vez de mudar a janela.

**Contraprova (06/12/2026, Casa):** após restaurar o Visual Studio com a solução `Telegram.WinUI`, uma nova inspeção de somente leitura identificou o Hermes no `Developer PowerShell 7`. A janela continuou maximizada e o foco permaneceu no terminal. Isso comprova descoberta e preservação nesta sessão, não colagem, envio ou compilação. Operações de entrada autorizadas seguem a receita visual existente e exigem verificação própria; não repetir colagem de efeito incerto.

**Quatro monitores, prova de 06/12/2026.** Reutilize o [cursor virtual Cua](../centraldark-hermes-visual-computer-use/references/native-cursor.md), sem confundir monitor com identidade de executor. Mapeie a topologia atual. Antes de agir, valide **HWID** (dispositivo autorizado), **PID** (processo vivo) e **HWND** (janela atual) junto com sessão, monitor e controle. HWID não substitui HWND; PID e HWND mudam e não viram constantes. No recibo compartilhado, use alias do dispositivo em vez de publicar HWID bruto. Por frente, associe missão, último resultado observado e próximo passo. Leituras independentes podem coexistir. Um escritor por alvo para foco, digitação e envio. Se a ação exigir entrada, confirme o alvo e o campo livre; execute uma vez e confira recebimento antes de repetir. Não minimize nem redimensione janelas existentes.

Nesta rodada, quatro sessões do Cua posicionaram um cursor por monitor por 12 segundos e fecharam 4/4. O CHEFE confirmou visualmente os quatro ao mesmo tempo. Nenhum clique ou digitação nesta prova. A primeira rota leu o estado do driver, mas a abertura de sessão retornou acesso negado; a demonstração só funcionou pela autorização pontual da plataforma. Essa autorização não se transfere a cliques ou escritas. Movimento aceito, render visto, mensagem enviada e execução concluída são evidências distintas.

### Delegar ao Hermes no terminal integrado

1. Reconcilie a missão pelo que está na tela, o alvo vivo e o prompt livre. Preserve a mesma instância e o tamanho da janela.
2. Use a sessão autorizada do Cua virtual para marcar o terminal identificado. Marcar não é clicar; neste caso o campo já tinha foco e o clique era desnecessário. Não mexa no mouse físico nem dispute foco.
3. Digite a instrução curta no campo certo. Nesta prova o Visual Studio recusou digitação em segundo plano (`background_unavailable`). A rota em primeiro plano funcionou somente com a janela já em foco, maximizada e sem forçar ativação. Se o foco mudar, pare sem digitar ou enviar.
4. Se o driver não confirmar o efeito, confira o texto inteiro no prompt. Com texto, alvo e semântica confirmados, use **um único Enter**. Não redigite nem repita Enter sob incerteza. Confira o texto no histórico e o início do processamento; aceite, resposta do agente e conclusão do trabalho são provas distintas.

**Contraprova (06/12/2026, Casa, `TDLib-0606`):** texto íntegro no terminal do Hermes, um Enter com efeito confirmado pelo histórico e Hermes processando. O Visual Studio permaneceu maximizado. Não foi necessário clicar. Não extrapolar esta entrega para compilação concluída, outro monitor ou outra sessão.

### Preflight do compilador x64 (somente o ambiente do processo)

No Windows PowerShell/PowerShell, selecionar a instância pretendida entre os resultados do `vswhere`; confirmar a versão exigida pelo projeto. Exemplo quando a instância mais recente é a correta:

```powershell
$vswhere = Join-Path ${env:ProgramFiles(x86)} 'Microsoft Visual Studio\Installer\vswhere.exe'
if (!(Test-Path -LiteralPath $vswhere)) { throw 'vswhere ausente' }
$vs = & $vswhere -latest -products '*' -requires Microsoft.Component.MSBuild Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath
if (!$vs) { throw 'Instancia com MSBuild e C++ x64 nao encontrada' }
$shell = Join-Path $vs 'Common7\Tools\Launch-VsDevShell.ps1'
if (!(Test-Path -LiteralPath $shell)) { throw 'Developer PowerShell ausente' }
& $shell -Arch amd64 -HostArch amd64 -SkipAutomaticLocation
Get-Command MSBuild.exe, cl.exe, link.exe | Select-Object Name, Source
$env:VCToolsVersion
$env:WindowsSDKVersion
dotnet --list-sdks
```

Conferir ferramentas no MESMO processo que executará o build. A presença do executável não demonstra linkedição bem-sucedida. Se o projeto usa uma versão específica do MSVC, confirmar `PlatformToolset`, `VCToolsVersion`, triplet vcpkg e compatibilidade das bibliotecas. Não misturar CRTs de versões distintas. Em CMD, utilizar `VsDevCmd.bat` ou `vcvars64.bat` e executar o builder no mesmo processo; não perder variáveis ao retornar a outro shell.

## Seis receitas

### 1. localizar_funcao

- Entrada: símbolo, workspace e, se houver, arquivo/linha do uso.
- Na solução carregada, posicionar o cursor no símbolo e usar Ir para Definição (F12) ou Peek (Alt+F12); Ctrl+T para procurar símbolo pelo nome. Confirmar o arquivo aberto, caminho, linha e assinatura. Distinguir declaração, implementação, sobrecarga, código gerado e metadados.
- Sem IDE acessível, usar `search_files` e `read_file` no cone do projeto para encontrar a definição e validar a assinatura. Classificar como busca textual até obter prova semântica.
- Saída: caminho:linha, assinatura, linguagem e origem da evidência. Se não encontrado, indicar limite da busca.

### 2. buscar_referencias

- Entrada: símbolo resolvido pela receita anterior. No Visual Studio, selecionar Localizar Todas as Referências (Shift+F12), escolher o escopo pertinente e aguardar a conclusão da busca. Usar a rota visual existente para ler os resultados; conferir consumidores reais e separar declaração de referência.
- Sem acesso visual, usar as ferramentas nativas de busca no escopo e conferir chamadas/importações. Não confundir coincidência textual com identidade do símbolo; não alegar cobertura de reflection, código gerado, IPC ou outros processos sem investigação.
- Saída: arquivos/linhas de consumidores, impactos e lacunas. Antes de editar, identificar os testes e dependências afetados.

### 3. listar_erros_compilacao

- Entrada: build já executado ou solicitado. Reutilizar o log/exit do builder atual antes de compilar novamente. Na IDE, abrir Lista de Erros e Saída de Build; separar diagnósticos IntelliSense de erros reais de compilação/link.
- Se for necessário compilar, usar receita 6. Para MSBuild direto, quando ele for o builder previsto pelo owner, usar `-clp:ErrorsOnly;Summary` (argumento entre aspas no PowerShell). Guardar o log local fora da árvore rastreada, com ID de execução. Não publicar binlogs brutos, parâmetros sensíveis ou caminhos de credenciais.
- Saída: exit code, primeiro erro causal, código (ex.: LNK1104), projeto, arquivo/linha quando presentes, toolset, log/recibo e próximo teste focal. Não confundir sintomas posteriores com a causa.

### 4. inspecionar_falha

- Entrada: falha reproduzível, processo DEV autorizado, configuração e passos de reprodução. Preservar o estado original. Se for erro de build, resolver pela receita 3, não anexar depurador.
- Para falha em execução, usar o depurador do owner. No Visual Studio, conferir projeto de inicialização, executar F5 ou usar a sessão DEV já aberta; configurar breakpoint/Exception Settings quando necessário. Em Debug > Windows, ler Call Stack, Locals e Output; confirmar arquivo, linha e valores estritamente necessários à causa. Usar Live Visual Tree para XAML quando suportado.
- Não pausar produção, anexar a processo alheio, executar expressões com efeitos colaterais ou coletar dados de conta/segredos. Sem suporte de depuração disponível, usar logs e reprodução controlada, explicitando a limitação.
- Saída: exceção, stack relevante, condição causal, delta mínimo, reprodução e resultado depois da correção.

### 5. executar_testes

- Entrada: mudança, runner definido pelo projeto, testes afetados. Usar o teste nativo existente, com filtro quando suportado. Em C#/.NET, usar Test Explorer ou `dotnet test` para o projeto de testes correto; conferir o runner e `--help` da versão local. Exemplo VSTest:

```powershell
dotnet test $testProject -c $configuration --filter $filter --logger 'trx'
$exit = $LASTEXITCODE
```

- Usar `--no-build` somente se o binário de testes corresponde à revisão/configuração atual. C++: Test Explorer, CTest ou runner do projeto. Electron/TypeScript: scripts npm/pnpm e Vitest existentes. Rust: Cargo. Python: runner existente (por exemplo pytest). Não instalar um runner novo por conveniência.
- Saída: comando real, versão/revisão, aprovados/reprovados/ignorados, exit, duração e log. Zero testes ou erro de descoberta não prova a mudança.

### 6. compilar_alteracoes

- Entrada: owner, workspace, revisão, configuração e arquitetura. Preferir o builder e as tarefas oficiais já existentes. Na IDE, Build do projeto/solução correspondente, sem Clean/Rebuild por padrão. Manter outputs e caches válidos; restaurar dependências só quando necessário.
- Para um projeto que realmente usa MSBuild direto, no Developer PowerShell do alvo, exemplo parametrizado (resolver variáveis antes de executar):

```powershell
# $project: caminho absoluto do projeto/solucao; $configuration e $platform: valores do projeto.
# $logDir: pasta de recibos autorizada, fora dos arquivos rastreados.
$runId = [guid]::NewGuid().ToString('N')
$binlog = Join-Path $logDir "$runId.binlog"
$consoleLog = Join-Path $logDir "$runId.txt"
& MSBuild.exe $project -t:Build "-p:Configuration=$configuration" "-p:Platform=$platform" '-clp:ErrorsOnly;Summary' "-bl:$binlog;ProjectImports=None" 2>&1 | Tee-Object -FilePath $consoleLog
$exit = $LASTEXITCODE
```

- Criar somente a pasta de logs autorizada se ainda não existir. Mesmo `ProjectImports=None` não sanitiza o binlog. Conservar localmente. Se o owner oferece script de build/publish, usar esse script em vez de substituir etapas por MSBuild genérico. Restaurar pacotes conforme a receita oficial quando requerido.
- Saída: exit, duração, alvo, versão do compilador, caminho/metadata/hash do artefato esperado. Verificar que o artefato corresponde ao build atual; não confundir arquivo antigo com produto novo. Executar smoke test autorizado. Build, publicação, integração e deploy têm provas distintas.

## Aprendizado real — CentralDark-gram / Unigram (05/12/2026)

Fonte: `ServerVpss/CentralDark-gram@edd56be627d732dd358aa86d88d944b8d34034ae`, `Documentation/Build-instructions.md`, `Telegram/Telegram.WinUI.csproj` e `Build.WinUI.ps1`. Bancada observada: `F:\.tmp\cd-unigram-winui-edd56be`; preservar a sessão de integração existente, não clonar de novo.

- Projeto WinUI 3: .NET 10, Windows SDK 26100, C++ nativo, vcpkg. Usar o builder oficial `pwsh -NoProfile -File Build.WinUI.ps1 -Unpackaged` a partir do checkout correto, quando não houver build concorrente. Usar `-SkipNative` somente após provar os pré-requisitos e artefatos nativos da revisão/arquitetura exigida; não assumir que todo arquivo `.winmd` comprova o build.
- Na medição anterior à instalação, MSVC `14.51.36231` não continha `lib\x64\vcruntimed.lib`; `14.44.35207` continha o arquivo e `vcvars64.bat -vcvars_ver=14.44` foi ativado com exit 0. Isso não comprova compatibilidade do toolset v143 com projetos v145 nem build WinUI. Revalidar CRT/SDK/Clang e versões após a instalação; preservar o toolset exigido ou provar alternativa consistente.
- O header `Libraries\twidget\platforms\windows\d2d_backend.h` faltava e submódulos twidget/QuickJS estavam incompletos. Investigar separadamente do CRT. Se ainda necessário, inicializar somente `git submodule update --init --recursive -- Libraries/twidget Libraries/widget-sandbox` e conferir os gitlinks/arquivos. Não repetir trabalho já realizado.
- Seleção pendente do instalador foi reduzida de 18,03 GB para 12,08 GB e instalação iniciada; o Windows SDK 26100 e .NET 10 já estavam presentes na medição. Dependências ARM exigidas pelo pacote WinUI C++ foram preservadas. Instalação concluída, recuperação do CRT, build final e integração no Harness ainda não foram comprovados nesta receita.

## Verificação e aprendizado contínuo

- Reutilizar o receipt/checkpoint existente. Registrar ação, alvo, revisão, ferramenta/versão, duração medida, exit, efeito, contraprova e NEXT_CURSOR. Não gravar segredos nem criar ledger paralelo.
- Medir redução de tempo, passos, tokens e erros somente com dados reais antes/depois. Registrar a melhoria no owner desta receita; não criar uma Skill por comando.
- Catálogo não comprova carregamento. Testar invocação pelo Hermes instalado e ler a saída real de cada rota utilizada. Sem prova da IDE ou integração, manter PENDENTE; nomes de receitas não são APIs registradas.

## Fontes oficiais para atualizar as receitas

- [Developer PowerShell](https://learn.microsoft.com/pt-br/visualstudio/ide/reference/command-prompt-powershell?view=visualstudio)
- [Ir para definição](https://learn.microsoft.com/pt-br/visualstudio/ide/go-to-and-peek-definition?view=visualstudio)
- [Referências](https://learn.microsoft.com/en-us/visualstudio/ide/finding-references?view=visualstudio)
- [MSBuild CLI](https://learn.microsoft.com/pt-br/visualstudio/msbuild/msbuild-command-line-reference?view=visualstudio)
- [Janelas do depurador](https://learn.microsoft.com/en-us/visualstudio/debugger/debugger-windows)
- [dotnet test VSTest](https://learn.microsoft.com/dotnet/core/tools/dotnet-test-vstest)
- [Requisitos do fork](https://github.com/ServerVpss/CentralDark-gram/blob/edd56be627d732dd358aa86d88d944b8d34034ae/Documentation/Build-instructions.md)


## Criterios de aceite e continuidade

Antes de ampliar esta Skill ou declarar aceite, consultar [criterios/README.md](criterios/README.md), [checklist](criterios/CHECKLIST.md), [roadmap](criterios/ROADMAP.md) e [regua de aceite](criterios/ACEITE.md). Preservar criterios, receipts e todas as receitas existentes; nao marcar PASS sem prova. Cumprir o contrato obrigatorio de evolucao abaixo, incluindo o reempacotamento integral.

## Pós-uso obrigatório e sincronização com a Skill Mãe

**Escopo exclusivo — `centraldark-visual-studio-build`:** antes de acionar este método, confirmar que o trabalho usa efetivamente esta Skill ou tem como alvo a evolução de seus próprios arquivos no owner canônico `CentralDark-Core/.agents/skills/centraldark-operational-method/Skills/centraldark-visual-studio-build`. Somente neste escopo executar o pós-uso obrigatório e, se houver delta material desta Skill, o ciclo MAIN → Casa → Hermes, backup, conferência e reempacotamento integral. Uma menção à Skill, uma tarefa genérica de Visual Studio ou a evolução de outra Skill não aciona este contrato por si só. Em tarefa mista, restringir o ciclo à parcela comprovadamente pertencente a esta Skill; não estender a obrigação à Skill Mãe, a outras Skills, ao projeto inteiro ou a agentes fora deste escopo. As regras próprias dos demais owners continuam vigentes. Sem identificação positiva do alvo, não executar este ciclo; não alterar ou reempacotar por ritual.

Aplicar em cada utilização desta Skill por ChatGPT, Hermes, Codex, Claude Code ou qualquer agente autorizado, inclusive consultas e falhas. Antes de encerrar, revisar os quatro documentos em [criterios/README.md](criterios/README.md), [CHECKLIST](criterios/CHECKLIST.md), [ROADMAP](criterios/ROADMAP.md), [ACEITE](criterios/ACEITE.md), a receita utilizada e seus testes. Atualizar os documentos afetados com prova real; corrigir defeito comprovado e cristalizar o teste reproduzível no mesmo owner. Sem delta material, registrar NOOP_JUSTIFIED e motivo no rastro existente, sem reescrever por ritual; sem permissão/acesso, registrar BLOCKED com caminho e NEXT_CURSOR. Não inventar atualização automática do pacote instalado.

Aplicar !EVOLVE conforme [receita da Mãe](../../references/AUTO-MELHORIA-COM-PROVA.md#evolve): baseline, menor delta, Busca na Web para informação técnica e versão pertinentes, prova, contraprova, classificação MELHOR/IGUAL/PIOR/UNKNOWN, registro e readback. Preservar último verde, expectativas dos testes, um escritor por escopo e gates canônicos. No recibo existente registrar ID, ambiente, revisão, comando, exit, evidência/hash, contraprova, classificação, NEXT_CURSOR e estado de sincronização. Toda melhoria material deve retornar ao owner canônico; nenhum catálogo, sincronizador ou loop paralelo.

### Contrato obrigatório de evolução — paridade MAIN, Casa e Hermes

A cada uso, melhoria, correção ou atualização desta mesma Skill, aplicar o pós-uso e o !EVOLVE acima. Toda evolução material exige execução do ciclo abaixo, não apenas recomendação, alteração do ZIP ou promessa de sincronização. A revisão pós-uso é obrigatória; quando não houver melhoria comprovada, registrar `NOOP_JUSTIFIED` no rastro existente, sem alteração artificial.

1. **Fonte e proteção:** reler BOOT, LEIA e os owners pertinentes na MAIN oficial `ServerVpss/CentralDark`. Fixar repo/ref/SHA, caminhos, escritor e inventário integral dos arquivos da filha. Comparar o conteúdo e os hashes da MAIN, Casa e Hermes. Identificar divergências e alterações locais antes de escrever. Preservar a versão anterior em backup verificável, incluindo recursos exclusivos do runtime; conferir inventário e hashes do backup antes de substituir qualquer arquivo. Reutilizar backup, lock e trilha de sincronização existentes, sem criar outro owner.
2. **Evolução com prova:** alterar somente o cone necessário no owner desta Skill; o agente deve preservar integralmente as seis receitas existentes, os critérios, checklist, roadmap, metadados, ícone e demais recursos válidos. Não substituir, omitir ou simplificar receita já aprovada para incorporar uma melhoria; só corrigir seu cone comprovadamente afetado, com teste e preservação da versão anterior. Executar os testes pertinentes e a contraprova do delta. Registrar aprendizagem, classificação e evidências no mesmo owner/rastro. Não declarar melhoria por simples edição de texto, nem sobrescrever divergências locais cegamente.
3. **MAIN:** registrar o delta específico no GitHub pelo fluxo canônico autorizado (commit/PR e gates aplicáveis). Reler a MAIN efetiva e conferir o SHA e os blobs publicados. Se a publicação não estiver autorizada, se houver colisão de escritor ou gate bloqueado, preservar o candidato e marcar `MAIN_SYNC=PENDENTE/BLOCKED`. Um commit local, PR aberto ou ZIP atualizado não prova MAIN atualizada.
4. **Casa primeiro:** reconciliar exclusivamente os arquivos desta Skill com a versão confirmada da MAIN. Conferir o inventário, o conteúdo e o hash de cada arquivo. Preservar checkout divergente, arquivos locais e o trabalho de outros owners. Não declarar o checkout inteiro sincronizado apenas por provar a paridade desta Skill.
5. **Hermes depois:** instalar/atualizar a mesma versão no diretório efetivamente consumido pelo Hermes, usando o mecanismo autorizado existente. Preservar referências e diferenças locais legítimas; não apagar, criar duplicatas de identidade nem alterar outras Skills. Confirmar o destino, inventário e hashes de todos os arquivos canônicos após a gravação. Verificar separadamente o carregamento e a utilização pelo Hermes, quando aplicável e autorizado; instalação física não equivale a carregamento ou execução funcional.
6. **Recibo e pacote:** conferir novamente MAIN, Casa, Hermes e backup contra o mesmo conjunto canônico. Atualizar o recibo existente com SHA da MAIN, caminho absoluto por ambiente, inventário, hashes antes/depois, backup e seu readback, testes, divergências, `NEXT_CURSOR` e classificação. O agente que evoluir esta Skill deve obrigatoriamente reempacotar a Skill completa como `skill.zip`, com todas as receitas existentes e todos os recursos do inventário canônico, nunca apenas o delta ou o SKILL.md. Validar o pacote, reabrir o ZIP, conferir N/N arquivos e seus hashes contra a mesma MAIN, registrar o SHA-256 do ZIP e entregar a versão exata. Não apresentar o ZIP como instalado automaticamente no GPT. Se a MAIN ou uma sincronização estiver bloqueada, identificar o pacote como candidato e manter a evolução PENDENTE, sem dispensar o reempacotamento.

**HUD obrigatório de fechamento para cada evolução material** (preencher com evidência atual, nunca copiar o verde do exemplo):

| Ambiente | Resultado exigido para 🟢 APROVADO |
| --- | --- |
| GitHub MAIN | Fonte e revisão da evolução confirmadas por readback do SHA e blobs |
| Casa | N/N arquivos canônicos idênticos à MAIN confirmada |
| Hermes | N/N arquivos canônicos instalados e conferidos contra a mesma MAIN |
| Backup da versão anterior | Preservado integralmente, caminho e hashes conferidos |

`N` é o total real do inventário canônico da versão evoluída (na versão anterior de referência, 7/7). Arquivos locais adicionais preservados devem ser identificados à parte; não contar como canônicos. Registrar `CARREGAMENTO_HERMES` e `PACOTE_GPT` separadamente; para toda evolução material, exigir pacote completo validado e readback N/N. Usar 🟡 PENDENTE para prova ausente ou dependência bloqueada, 🔴 FALHOU para erro comprovado e 🟢 APROVADO somente após verificação real. Sem os quatro verdes da tabela, o `PACOTE_GPT` completo validado e os gates/testes aplicáveis, não declarar `EVOLUCAO_CONCLUIDA` nem `FIXED_POINT`. Nunca contornar autorização, autenticação ou gates para produzir verde. Corrigir o menor delta causal, preservar o último verde e continuar pelo próximo cursor comprovado.

### Resolução portátil de caminhos

- Owner relativo à raiz Git: `CentralDark-Core/.agents/skills/centraldark-operational-method/Skills/centraldark-visual-studio-build`.

- Casa, caminho absoluto observado: `F:\CentralDark\CentralDark-Core\.agents\skills\centraldark-operational-method\Skills\centraldark-visual-studio-build` (não fixar em outros ambientes).

- A partir da filha: `../../SKILL.md` (Mãe), `../../catalogo/INDICE-PESQUISA.md` (índice), `criterios/README.md` (critérios).

- Resolver raiz no checkout autorizado com `git -C <checkout-confirmado> rev-parse --show-toplevel`, conferir repo/ref/HEAD e juntar o caminho relativo. Scripts devem resolver recursos a partir de sua própria pasta, não Downloads nem cwd aleatório.

- ChatGPT/GitHub sem checkout: ler BOOT e LEIA da MAIN e resolver [owner canônico](https://github.com/ServerVpss/CentralDark/tree/main/CentralDark-Core/.agents/skills/centraldark-operational-method/Skills/centraldark-visual-studio-build) pelo conector autorizado. Em pacote portátil, recursos internos relativos; referências à Mãe dependem do checkout ou conector. Sem acesso, PENDING/BLOCKED, nunca criar Mãe substituta.

- Reutilizar `../../scripts/atualizar-catalogo-self-healing.ps1` e índice existente conforme a Mãe, sem importar outra cópia da filha. Não regenerar catálogo global sobre checkout divergente sem reconciliar. MAIN, checkout, pacote instalado e loader Hermes são provas distintas.

Reempacotamento integral obrigatório em toda evolução material desta Skill. Esta obrigação não concede autoridade adicional para publicar, instalar em outros destinos, promover ou contornar gates.


<!-- CENTRALDARK_MCCC_TRANSICAO_FERRAMENTAS_20261213 -->
**!ANTECIPAR no build:** recuperar [cristal de transição](../../references/AUTO-MELHORIA-COM-PROVA.md#cristal-transição-entre-ferramentas-e-antecipação) F11/F13/F15/F16, C14/C18/C21–C25. Diferenciar ambiente/compilador, dependências fixadas, código e execução CI; validar executor/arquitetura/venv/lock real antes de reparar. Rodar testes do cone independente em paralelo de leitura com fila de CI, preservando writer e gates. Não trocar ambiente nem instalar dependência fora do owner por hipótese; um teste local não equivale a CI do mesmo HEAD.
<!-- /CENTRALDARK_MCCC_TRANSICAO_FERRAMENTAS_20261213 -->

## !EVOLVE — reconciliacao isolada e integracao pelo funil

Antirreceita comprovada em 08/12/2026: checkout Casa main 7656b9b71785 com alteracoes locais e Skill Mae nao rastreada; a publicacao isolada nao foi tentada na primeira rodada. CHECKOUT_DIVERGENTE != GITHUB_INDISPONIVEL. Nao transferir o diagnostico ao CHEFE. Fixar MAIN corrente, owner, escritor e paths; verificar PRs que tocam o escopo, comparar hunks, reconciliar somente o delta material, verificar regras reais da branch, validar candidato, publicar pela trilha permitida com pai esperado e sem force, conferir blobs e registrar no funil vigente. Se o conector nao der acesso ao tree/base, usar gh autorizado no ambiente existente, sem trocar identidade para contornar limites. Nunca copiar a Mae local inteira para a MAIN nem incluir outras mudancas do checkout. Preservar o ultimo verde e declarar as fronteiras materiais.

### Integracao Developer por owner existente

Usar os owners abaixo por pertinencia; nao copiar branches legadas, inventar capacidades nem promover PRs inteiros por compartilharem SKILL.md. A matriz de reconciliacao dos sete PRs e seus gates esta no [roadmap](criterios/ROADMAP.md). Ler estado vivo e aplicar testes do owner antes de executar as capacidades.

- [Promocao DEV e regra de entrega](../../../../../RULES.md).
- [Ponte Casa/Contabo](../../../../../scripts/remote-bridge/CENTRALDARK-CASA-COMMANDER.md).
- [HUD e resposta operacional](../../../../../docs/CONSCIENCIA/PADRAO-RESPOSTA-SEGREDO-CHEFE.md).
- [Funil e rastro CURRENT](../../../../../docs/HUD/README.md).
- [Metacognicao e verificacao](../../../../../docs/CONSCIENCIA/METACOGNICAO-OPERACIONAL.md).
- [Runner e GitHub Actions](../../../devops/github-actions-runner-diagnostics/SKILL.md).
- [Operacoes Hermes](../centraldark-hermes-operations/SKILL.md).
