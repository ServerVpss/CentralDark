# Checklist integral de conformidade

Total: 49 critérios. Estado inicial: não marcado; evidência anterior só conta após reconciliação com a entrega atual. Marcar `[x]` apenas após prova identificável. O estado de execução e o comprovante ficam no próprio registro do critério. N/A exige motivo, escopo e decisão verificável; nunca converter FAIL/UNKNOWN em N/A.

## Arquitetura e preservação

- [ ] A01 — Preservar 100% da arquitetura original no escopo autorizado.
- [ ] A02 — Impedir arquitetura paralela: uma Skill, um owner, um writer por escopo.
- [ ] A03 — Preservar as seis receitas anteriores e funcionalidades comprovadas.
- [ ] A04 — Reutilizar owners, ferramentas, processos e builders nativos existentes.
- [ ] A05 — Comprovar ausência de regressões nos testes aplicáveis; nunca alterar expectativas para obter aprovação.

## Executores nativos

- [ ] B01 — Mapear todos os perfis reais do Windows Terminal, inclusive Ubuntu e registros openKylin repetidos; reconciliar por GUID.
- [ ] B02 — Resolver caminhos exatos, GUIDs, versões, comandos, funcionalidades e disponibilidade.
- [ ] B03 — Implementar seleção automática do executor adequado à linguagem, alvo, projeto e ambiente.
- [ ] B04 — Validar Developer PowerShell e Developer CMD com toolchain no mesmo processo do build.
- [ ] B05 — Validar Windows PowerShell, CMD, PowerShell moderno/7, Git Bash, WSL, Azure Cloud Shell e perfil Claude Code conforme autorização e capacidade.
- [ ] B06 — Impedir builds concorrentes sobre os mesmos outputs; recuperar PID, checkout, revisão e log antes de executar.

## Pesquisa e diagnóstico

- [ ] C01 — Pesquisar repositórios CentralDark e owners canônicos vigentes.
- [ ] C02 — Recuperar incidentes, casos de uso e soluções anteriores comprovadas.
- [ ] C03 — Identificar causas reais, erros exatos e recorrência quando houver denominador verificável.
- [ ] C04 — Usar Busca na Web para consultar documentação oficial, issues upstream e versões pertinentes; citar fonte.
- [ ] C05 — Registrar antirreceitas; evitar termos genéricos e não repetir diagnósticos válidos.
- [ ] C06 — Aplicar !EVOLVE em cada melhoria material: baseline, menor delta, medição, contraprova e readback.

## Capacidades Developer

- [ ] D01 — Localizar funções e referências com caminho, linha, assinatura e consumidores.
- [ ] D02 — Diagnosticar erros de compilação com primeiro erro causal, pacote, versão e exit code.
- [ ] D03 — Depurar falhas de runtime no owner existente, sem tocar processos alheios ou PROD.
- [ ] D04 — Executar testes automatizados nativos e preservar seus limites e expectativas.
- [ ] D05 — Compilar aplicações Desktop Windows na Casa com builder nativo e MSVC quando exigido.
- [ ] D06 — Compilar frontend, backend e aplicações Electron sem confundir build Linux com artefato Windows.
- [ ] D07 — Validar C/C++, C#/.NET, WinUI, Code-OSS/node-gyp, TypeScript/React, Python/Hermes, Rust/Tauri, Docker/Compose e CI conforme o escopo.
- [ ] D08 — Integrar logs reais, porcentagens com denominador e andamento no Mini TUI nativo existente.

## Testes, equivalência e cristalização

- [ ] E01 — Executar testes mínimos, funcionais e reproduzíveis para cada receita aplicável.
- [ ] E02 — Comprovar equivalência funcional das rotas aplicáveis, incluindo resultado e efeitos, sem pressupor equivalência entre shells.
- [ ] E03 — Executar contraprovas de regressão no mesmo candidato e preservar último verde.
- [ ] E04 — Registrar comandos, versões, alvo, revisão, exit codes, duração, hashes e evidências verificáveis.
- [ ] E05 — Cristalizar receitas aprovadas, resultados, erros e correções dentro da própria Skill, sem segredos.
- [ ] E06 — Validar referências, metadados, scripts e índice internos; testar scripts realmente executáveis.
- [ ] E07 — Comprovar funcionamento na Casa por execução e readback reais.
- [ ] E08 — Comprovar funcionamento no ChatGPT por instalação e invocação efetiva, quando autorizado; documentação não prova consumo.

## Organização e aceite final

- [ ] F01 — Criar índice interno funcional e organizar referências por especialidade e caso de uso.
- [ ] F02 — Preservar identidade, metadados, nome e ícone original.
- [ ] F03 — Validar 100% dos critérios aplicáveis com provas; registrar justificativa de N/A, sem excluir falhas.
- [ ] F04 — Resolver pendências críticas, sem manipular testes ou inventar evidências.
- [ ] F05 — Comprovar FIXED_POINT conforme owner e régua Michelin vigentes.
- [ ] F06 — Reempacotar a Skill completa em `skill.zip` após cada evolução material, preservar receitas e recursos, validar N/N e SHA-256; se houver bloqueio, identificar o pacote como candidato, sem dispensar a entrega.

## Método operacional

- [ ] G01 — Aplicar !MICHELIN conforme AGENTS.md e verificador canônico; não autocertificar três estrelas.
- [ ] G02 — Aplicar !KIMETSU na execução do menor delta útil e na contraprova.
- [ ] G03 — Aplicar !SELF-CORRECTION ao identificar divergência, falha ou diagnóstico inválido.
- [ ] G04 — Não reiniciar a missão: preservar intenção, GOAL, checkpoint, rastro e próximo cursor.
- [ ] G05 — Não aguardar autorização redundante para operações já autorizadas; preservar limites obrigatórios.
- [ ] G06 — Nunca inventar leitura, execução, teste, commit, deploy ou entrega.
- [ ] G07 — FIXED_POINT PENDENTE = CONTINUAR pelo menor delta autorizado nos turnos disponíveis; registrar fronteira real.

- [ ] G08 — Revisar os quatro documentos e receitas afetadas em cada uso real; atualizar com prova ou registrar NOOP_JUSTIFIED/BLOCKED no rastro existente.
- [ ] G09 — Reconciliar melhorias comprovadas com o owner da Skill Mae e indice; validar caminhos relativos e raiz Git resolvida.
- [ ] G10 — Em toda evolução material desta Skill, exigir MAIN confirmada, Casa e Hermes N/N arquivos canônicos, backup e pacote integral verificados; registrar carregamento separadamente. Sem delta, NOOP_JUSTIFIED. Não estender este ciclo a outras Skills.

## Bancada VS Code - criterios focais (17/12/2026)

- [ ] VS01 - Consumir o setor VS Code do Segredo Agente Remoto e mapa vivo sem duplicar catalogo; comprovar workspace, autoridade SSH e terminal local/remoto antes da acao.
- [ ] VS02 - Localizar story e componente real; provar diff DEV, HMR/render e teste do cone afetado. Controls e HTTP 200 isolados nao provam edicao persistente.
- [ ] VS03 - Reusar builder/teste/depurador do owner; provar exit, readback, contraprova, preservacao do writer e recibo. ACP conectado nao prova acesso ao cwd nem execucao.

## Registro de prova por critério

`ID | estado (PASS/FAIL/PENDING/NOT_RUN/N/A) | ambiente | owner | revisão | comando | exit | evidência/hash | contraprova | próximo cursor`

Não marcar aprovação geral por quantidade de arquivos escritos, instalação de dependências ou HTTP 200 isolado. O denominador é o conjunto de critérios aplicáveis, com N/A justificado e registrado separadamente. O reempacotamento integral é obrigatório neste escopo e não autoriza instalação no ChatGPT, publicação ou bypass de gates.

## Evidência focal — 08/12/2026

Baseline MAIN `5d008dfc48ffa39602be6505bc883dc25206c762`, SKILL.md blob `2ba192e9090d46e4878b04e1087a44f69c3731cb`; Casa/Hermes 7/7 arquivos canônicos. Provas deste baseline, não aceite global dos critérios:

- B02/B04 (parcial): `vswhere -products * -requires Microsoft.Component.MSBuild Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -format json` retornou uma instância completa e launchable (Community 18.11.12328.437). A receita existente `Launch-VsDevShell.ps1 -Arch amd64 -HostArch amd64 -SkipAutomaticLocation` ativou o processo PID 52356; `Get-Command MSBuild.exe,cl.exe,link.exe` encontrou os binários x64, MSVC 14.51.36231 e SDK 10.0.26100.0. `MSBuild.exe -version -nologo` retornou 18.11.1.51303, exit 0; `dotnet --list-sdks` exit 0. Sem compilação, linkedição ou teste Developer CMD. [Fonte oficial](https://learn.microsoft.com/pt-br/visualstudio/ide/reference/command-prompt-powershell) consultada em 08/12/2026.
- E07 (parcial): no Python do Hermes instalado, `tools.skills_tool.skill_view("centraldark-visual-studio-build", preprocess=False)` retornou success=true, readiness=available, diretório da filha correto e conteúdo idêntico ao SKILL.md instalado (SHA-256 `de61df4347ebebd40bc79f8f2546dd57c74a523791299cbd8329fd7552aaa62c`); catálogo encontrou uma identidade, exit 0. Não comprova uso por um modelo, build ou instalação no ChatGPT.
- E08 (parcial, 13/12/2026): biblioteca ChatGPT exibiu `CentralDark · Visual Studio Build` com o mesmo olho dourado do Segredo Agente Remoto em **Instaladas** e **Criados por mim**, após `Salvar alterações`; aceite visual do CHEFE registrado. Isso comprova identidade visual na biblioteca, não invocação efetiva da skill nem igualdade integral de bytes até readback nativo.
- B01/B03/D08: perfis por GUID, seleção automática de executores e integração de eventos do Mini TUI permanecem PENDENTES. Preservar os owners existentes; descoberta de comandos e presença da janela não provam execução integrada.
