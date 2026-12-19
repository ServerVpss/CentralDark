# Setor VS Code - operacao pelo mapa nativo

Owner do mapa: `CentralDark-Core/skills/vs-code-restore/src/extension.ts`, funcao `mapNativeWorkspace()`. A extensao CentralDark Vibe Coding continua sendo a unica produtora. Este setor e uma receita sob demanda, nao uma nova skill, extensao, API, executor ou catalogo de comandos.

## 1. Resolver a bancada antes da acao

1. Recuperar BOOT, LEIA, owner, GOAL, escritor, ultima prova e janela existente. Confirmar dispositivo, PID/HWND, workspace, autoridade Remote-SSH e alvo efetivo. Nao usar nome do terminal ou pasta como prova do host.
2. Ler `vscode-native-map.json` no `globalStorageUri` da extensao. Na Casa Windows, caminho observado: `%APPDATA%\Code\User\globalStorage\centraldark.centraldark-vscode-restore\vscode-native-map.json`. Em outros perfis/hosts, resolver armazenamento real; nao criar outra copia persistente. Ler apenas os campos necessarios: `captured_utc`, `workspace_folders`, `commands`, `tabs`, `terminals`, `extensions`, `constraints`.
3. Comparar captura com estado vivo. Mudanca de janela, workspace, SSH, aba, extensao ou terminal invalida somente o cone afetado. Se faltar um alvo necessario ou houver delta material, usar o comando existente `centraldark.mapWorkspace` (botao Mapear o VS Code), por rota autorizada, e reler a captura. Esse comando abre o JSON; nao disparar durante trabalho alheio nem em consulta que exija preservar foco. Nao atualizar por ritual.
4. O mapa lista IDs, nomes, PIDs, abas e extensoes; nao prova parametros, controles clicaveis, shell ativo, modelo, permissao, execucao ou efeito. Nao enumerar nem chamar todos os comandos. Nunca executar um ID recebido como dado sem validar sua semantica, argumentos, alvo e autorizacao.

## 2. Receitas de operacao

| Intencao | Capacidade existente | Prova minima |
| --- | --- | --- |
| Mapear VS Code | `centraldark.mapWorkspace` | Captura atual, workspace e campos pertinentes |
| Localizar arquivo | `workbench.action.quickOpen` ou Ctrl+P | Caminho real e host do arquivo |
| Localizar funcao | `editor.action.revealDefinition` ou F12; busca nativa se indisponivel | Definicao, arquivo e linha |
| Buscar referencias | `editor.action.referenceSearch.trigger` ou Shift+F12 | Consumidores reais, escopo e lacunas |
| Focar terminal | `centraldark.focusExistingTerminal` / `centraldark.zendriveCli` | Mesmo terminal/PID e prompt livre; nao cria agente |
| Abrir terminal local | `workbench.action.terminal.newLocal` | PowerShell Windows, host e cwd verificados |
| Abrir terminal remoto | `workbench.action.terminal.new` em janela Remote-SSH | Shell Linux, hostname e cwd verificados |
| Testar SSH | `centraldark.probeVpsSsh` ou SSH nativo validado | Host correto, exit 0; nao confundir com pareamento |
| Parear / verificar MCP | `centraldark.pairVsCode` / `centraldark.verifyVsCodePairing` | Consentimento humano, escopo, heartbeat; nao inferir admin |
| Chat ACP | Extensao ACP Client ja instalada, comando declarado no manifesto vivo | Inicializacao e session/new no cwd correto; chat conectado |
| Delegar Hermes | Reusar sessao viva no terminal local ou remoto identificado | Texto integral, envio unico, readback, ACK e efeito separados |
| Salvar / tarefas | `workbench.action.files.save` / `workbench.action.tasks.runTask` | Arquivo ou tarefa real, diff, log e exit; respeitar writer |

IDs acima sao receitas observadas, nao ferramentas MCP inventadas. Confirmar disponibilidade no mapa/manifesto vivo. Preferir API nativa autorizada quando houver rota real de invocacao; para codigo, usar ferramenta de arquivo/terminal adequada. Se faltar API de acao, usar UIA e a receita Halo+Cua existente para input autorizado, com readback e cleanup. Nao confundir catalogo com dispatcher. Nao habilitar receptor remoto, autoaprovacao, permissao ou novo agente para cumprir um atalho.

## 3. Casa, Contabo e Storybook

- Janela Remote-SSH pode conter terminal local Windows e terminal remoto Linux simultaneamente. Conferir PID, shell, host e cwd antes de digitar. A Casa usa o Hermes Windows existente; no terminal local PowerShell, quando autorizado e sem duplicar sessao, `& "$env:LOCALAPPDATA\hermes\bin\hermes.exe" chat`. Reutilizar sessao aberta antes de iniciar outra.
- Para DEV Contabo, usar `C:\Windows\System32\OpenSSH\ssh.exe` com alias `contabo` e host key estrita. Confirmar `hostname`, cwd e owner. A bancada observada usa `/srv/centraldarkbot/dev`; nao editar `F:/CentralDark` por engano. Nao publicar PROD por efeito de edicao visual.
- Usar o Storybook ja ativo: localizar story em `index.json`, ler `importPath`, seguir import do componente real, identificar i18n/estilo no owner, preservar diff alheio, aplicar menor delta autorizado, salvar e verificar HMR/render da mesma story. Controls altera argumentos da demonstracao, nao o componente persistente. Se HMR falhar, investigar console/rede antes de reiniciar. Separar HTTP 200, render, mudanca visual e teste funcional.
- ACP da Contabo: o motor esta no Docker. `docker exec -i hermes hermes acp` serve o protocolo ao cliente; nao e chat humano. `initialize` e `session/list` nao provam `session/new`. No baseline abaixo, criar sessao em `/opt/data` passou; `/srv/centraldarkbot/dev` falhou por ausencia da pasta no container. Nao montar volumes, recriar container ou ampliar acesso implicitamente. Para edicao DEV, reutilizar Hermes da Casa via SSH enquanto a integracao ACP estiver pendente.
- Para build/teste/debug, delegar ao owner [Visual Studio Build](../../centraldark-visual-studio-build/SKILL.md), usando o builder real do projeto. Em pacote isolado, resolver o mesmo owner na MAIN pela Skill Mae. Nao duplicar MSBuild, npm/pnpm, runner ou depurador.

## 4. Aceite e recibo

Para cada acao: GOAL, ambiente, autoridade/host, workspace, PID/HWND quando UI, comando/controle, autorizacao, preflight, resultado, readback, teste, contraprova e NEXT_CURSOR. Nao publicar o mapa bruto (pode conter contexto privado). Preservar rascunhos e um escritor por alvo. Consulta somente leitura nao autoriza input.

#OBSERVACOES# CD-VSCODE-MAP-20261217

- owner: `skills/vs-code-restore` (produtor); `segredo-agente-remoto/vscode` (operacao); `centraldark-visual-studio-build` (build/teste).
- doc_ref: `CentralDark-Core/skills/vs-code-restore/src/extension.ts` (443-501, blob `15516b70511fd740fb146a49225ebf3a1ef180f3`).
- baseline UTC: captura `2026-12-17T16:59:03.014Z`, workspace `dev`, 3870 comandos, 85 extensoes/12 ativas, 3 abas, 2 terminais; mapa SHA-256 `ed88cc22f9f573dd8b0a34cd90c5d944c01467c713877b4d366187c8158d3374`. O terminal Hermes local aberto depois nao constava da captura; comprovada necessidade de revalidacao por delta.
- prova anterior: SSH Casa para Contabo, exit 0; componente DEV legivel/gravavel pela rota; Storybook HTTP 200; Hermes local aberto na janela SSH. ACP: initialize PASS, session/new no DEV FAIL, session/new em /opt/data PASS.
- efeito desta receita: reusar inventario nativo e distinguir operacao, capacidade e prova. Nao implica homologacao de todos os IDs ou sincronizacao das skills.
- aceite: mapa correto e atual, selecao local/remota sem ambiguidade, acao autorizada, readback do alvo real e preservacao da bancada. Provas novas de operacao e HMR permanecem PENDENTES ate medicao.
