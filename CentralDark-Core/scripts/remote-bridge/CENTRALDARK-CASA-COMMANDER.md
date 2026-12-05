# CentralDark Casa Commander — MCP único + Tailscale privado

## Arquitetura instalada no repositório
- **MCP CentralDark** continua o único control plane e expõe 4 tools de Casa.
- **Casa Windows:** CentralDark-Casa-Agent.mjs escuta somente em 127.0.0.1:9101.
- **Tailscale Serve:** expõe SEGREDO:9100 -> 127.0.0.1:9101, sem exposição pública.
- **Engine local:** software aberto MIT wonderwhy-er/DesktopCommanderMCP, pacote imutável @wonderwhy-er/desktop-commander@0.2.48 rodando via stdio. O serviço remoto do fornecedor NÃO participa. Código-fonte e licença: https://github.com/wonderwhy-er/DesktopCommanderMCP.
- **Tray One Shot:** scripts/remote-bridge/canonical/ABRIR-MENU-TRAY.cmd inicia e registra a tarefa automática CentralDark-Casa-Commander; o menu alternativo é MENU-OPERACIONAL-TRAY.ps1.

## Pré-requisitos
1. Node.js/npx, PowerShell, Tailscale autenticado na Casa e arquivo CentralDark-Casa-Agent.mjs instalado na pasta do projeto.
2. Mesmo segredo aleatório (>=24 caracteres) configurado com o nome CENTRALDARK_CASA_BRIDGE_TOKEN nos ambientes seguros da Casa e do MCP VPS. NÃO escreva o segredo no GitHub, no chat, em scripts, na URL ou em logs.
3. Na VPS, CENTRALDARK_CASA_TAILSCALE_HOST=segredo, se necessário (MagicDNS); não apontar para endereço público.
4. Para operações que modificam arquivos/processos, o opt-in local CENTRALDARK_CASA_WRITE_ENABLED=true é exigido, além de OAuth admin, auditoria de startup e confirmação PERMITO SEGREDO. O padrão é somente leitura.

## Execução única na Casa
No diretório do repositório atualizado:
    powershell -NoProfile -ExecutionPolicy Bypass -File scripts\remote-bridge\CentralDark-Remote-Bridge.ps1 -InstallAutoStart

Ou duplo clique no ABRIR-MENU-TRAY.cmd existente. A tarefa no Agendador inicia ao logon e reconcilia a cada 5 minutos. Não é garantia com PC desligado, conta deslogada, internet/VM fora do ar ou segredo ausente.

## Prova E2E
1. No Windows: http://127.0.0.1:9101/health -> ok:true.
2. Na VPS/MCP: centraldark_casa_status.
3. No MCP: centraldark_casa_list_directory com path=F:\_worktrees.
4. Somente o retorno atual da pasta comprova leitura. Branch, processo e saúde não bastam.

## Limites
- A mudança está inicialmente em branch/PR: não significa merge, instalação, deploy, login nem readback da Casa.
- Não ativa permanentemente o PC desligado e não burlar controles da plataforma.
- Os scripts históricos do Remote Desktop Commander permanecem no Git para auditoria; não são chamados pelo novo One Shot.

## Casa Remote Read — candidata de receita executável (05/12/2026)

Owner da receita: `docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/PROVEN-EXECUTABLE-RECIPE.yml#CASA_REMOTE_READ`. O claim correspondente é `PROVEN-CLAIMS.lock.json#CASA_REMOTE_READ`; ambos reutilizam `PROVEN_PATH_REPLAY_LOCK`. Esta entrada não cria bridge, cofre, loader, runner, ledger ou nova política.

O fluxo comprovado historicamente foi `centraldark_casa_read_file` sobre `F:\CentralDark\.git\HEAD`: HTTP 200, resultado `ref: refs/heads/main`, duração observada 602 ms, `execution=CASA_ENGINE_RESULT`, `route=CASA_TAILSCALE_NATIVE`, correlação `fdf5e8e4-70f1-4a5a-8d2a-7b798acefb8c`. O health associado registrou `engine_connected=true`, `remote_vendor=false`, `MQTT=DISABLED`, correlação `0b2d50d3-4792-4215-8204-03e383a3f8c7`. Não houve Remote Desktop Commander externo nessa leitura. Estes são recibos históricos, não prova de transporte sem Tailscale, consumo pelo Hermes da Contabo, receita selada ou migração nativa.

### Bindings, autenticação e recuperação

- `CENTRALDARK_CASA_BRIDGE_TOKEN` é referência protegida: o executor Windows existente obtém o valor pelo cofre DPAPI do usuário atual; somente presença/validade é verificável. Nunca imprimir, copiar para GitHub, logar ou registrar seu valor.
- `CentralDark-Casa-OneShot.ps1` é o gerador/instalador existente da bridge; o agente instalado, o motor local (`CENTRALDARK_CASA_ENGINE_ENTRY`), a porta local `127.0.0.1:9101`, a exposição privada Tailscale `:9100` e o MCP Contabo são bindings distintos. Processo ativo, porta aberta e health não substituem autenticação ou execução.
- Recuperação usa o mesmo owner: classificar cofre/configuração, binding, rede/serviço ou consentimento; preservar rota e credencial existentes; não reiniciar serviço, alterar permissão, trocar token ou remover Tailscale nesta receita. Um rollback só é PASS após nova leitura autorizada pela rota preservada.

### Limites de autorização

- **ADMINISTRAÇÃO:** usa a identidade administrativa, dispositivo pareado, escopo e políticas já existentes. A leitura `centraldark_casa_read_file` pertence a esse fluxo quando a autorização efetiva for revalidada.
- **ATENDIMENTO:** o consentimento local é deliberadamente limitado: `tools/list` e `readWithConsent` expõem/executam apenas `list_directory`. Não ampliar essa sessão para encobrir uma necessidade administrativa.
- **CHAT_ONLY:** conversa com Hermes sem ferramenta administrativa ou execução remota.

### Histórico, prova e sucessão

Os recibos originais são [7432495139](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7432495139), [7434280948](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7434280948) e [7434360488](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7434360488). Erros preservados: health não prova tool call; a corrida de partida do motor exigiu aquecimento; uma presença DPAPI não prova sessão válida; suporte consentido não é administração. A solução comprovada foi manter o motor local e a rota autenticada existentes, sem usar fornecedor externo.

Uma migração arquitetural não pode utilizar a documentação da implementação nova para apagar o histórico operacional da implementação anterior. Ambas precisam coexistir documentalmente até a substituição ser comprovada. Logo Tailscale, token de ponte e recuperação antiga permanecem documentados e disponíveis até a paridade nativa provar leitura, listagem, identidade/autorização, isolamento, consentimento/expiração/revogação, fila sem duplicação, recibo correlacionado, recuperação, rollback e consumo real pelo Hermes da Contabo.

Replay atual em 05/12/2026T08:24:37Z: o binding Windows existente carregou a referência DPAPI_CURRENT_USER sem emitir seu valor e leu novamente `F:\CentralDark\.git\HEAD` pelo agente local. O retorno foi HTTP 200, `CASA_ENGINE_RESULT` e `ref: refs/heads/main`; o health posterior confirmou `engine_connected=true`, `remote_vendor=false` e último tool autorizado `read_file`. A contraprova equivalente sem autenticação retornou HTTP 401, sem efeito de leitura. O teste do contrato de suporte continua limitando consentimento a `list_directory`.

Estado desta receita: `SEALED_PROVEN_LEGACY_CAPABILITY_CURRENT_REPLAY`. O selo é somente da capacidade antiga de leitura autorizada, sob o mesmo fingerprint; não sela transporte nativo, isolamento/expiração/revogação por conta, consumo pelo Hermes Contabo, migração ou FIXED_POINT global. `PARIDADE_NATIVA`, `HERMES_CONSUMIDOR`, `MIGRACAO` e `FIXED_POINT` continuam pendentes. Próximo cursor: aguardar CI no mesmo HEAD e medir critérios de paridade sem retirar a rota antiga nem reabrir o selo da capacidade preservada.
