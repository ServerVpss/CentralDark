---
title: "05 SSH VPS"
date: 2026-06-29
tags: ["consciencia"]
updated: 2026-12-06
---

# 05 — SSH na VPS


<!-- CURRENT_VMWARE_LINK_SSH_REUSE_20261103 -->
## 🍒+1 SSH Casa→VMware (não confundir com a VPS e com SFTP AkyronHost)

A fonte operacional da VM está na [Skill VMware existente](../../.agents/skills/centraldark-operational-method/Skills/centraldark-linux-vmware-rawdisk/SKILL.md) e na [receita Kingston](../../.agents/skills/centraldark-operational-method/Skills/centraldark-linux-vmware-rawdisk/references/RECEITA-KINGSTON-20261103.md). **Não partir de `Segredo-VPS` para localizar a VM**. Prova atual: processo VMX em `E:\VMs\CENTRALDARK-OS\CENTRALDARK-OSh.vmx`; `vmrun` = `192.168.35.130`; alias `openkylin-vm` ainda em `192.168.35.128` (timeout), SSH Casa→VM usando override pontual e host key previamente verificada = **PASS**. VM Tailscale sem aprovação do administrador; VM→VPS não comprovado. Nenhuma configuração SSH foi alterada, e o acesso SFTP à AkyronHost descrito mais abaixo é **outro servidor e outra finalidade**. `CURRENT > HISTORY`; `NEXT_CURSOR=REMEASURE_VMWARE_DHCP_BEFORE_VPS_PROBE`.
<!-- /CURRENT_VMWARE_LINK_SSH_REUSE_20261103 -->

## Mapa CURRENT de acesso — 06/12/2026 (Bahia)

**Reconciliação vigente — 16/12/2026:** o alias Windows `contabo` foi revalidado no host SEGREDO; o openKylin WSL2 local foi removido. Usar inventário WSL e instalador para resolver a distribuição própria, sem iniciar automaticamente. [Decisão e recibo](https://github.com/ServerVpss/CentralDark/pull/2199#issuecomment-7770590742). As provas datadas de 06/12 e anteriores permanecem históricas quando o alvo mudou.

Owner de seleção de rota SSH; o inventário Docker/rede/Compose vivo permanece em [EasyPanel](../../infra/easypanel/README.md#snapshot-current--06122026), o contrato da API privada em [Hermes](../../infra/api/hermes/README.md#current--06122026) e os domínios em [API-CENTRALDARK](../DOMINIOS/API-CENTRALDARK.md). Ler o mapa pertinente antes de executar, não reusar IP ou cliente por semelhança de nome.

| Alvo | Origem/cliente preferencial | Binding | Estado e limite |
|---|---|---|---|
| Contabo, VPS externa | PowerShell da Casa SEGREDO, **`ssh.exe` nativo Windows** | alias `contabo`; host confirmado `vmi3790535`, usuário `root`, diretório `/root`; IP documentado `144.91.114.42` | BatchMode autenticou sem prompt e exit 0 em 06/12 e 16/12; IP de origem documentado em API-CENTRALDARK; não substituir alias por IP nem presumir IP imutável |
| DEV CASA (Forja / VPS Local / VPS da Casa) | Windows SEGREDO + Linux próprio opcional | `wsl.exe --list --verbose`; resolver distribuição selecionada pelo instalador antes de `wsl.exe -d <distro-validada> --exec <comando>` | CentralDark-Minimal-Clean (padrão) e CentralDark-Minimal registrados, parados em 16/12; não iniciar automaticamente; paridade pendente |
| Histórico: Windows → openKylin → SSH Contabo | SSH iniciado **dentro** do openKylin | alias `contabo` | FALHOU em 06/12; distro removida em 16/12: Permission denied (publickey,password). Não substituir o cliente Windows nem pedir senha por essa falha |
| Servidor legado / Hostinger | Git OpenSSH histórico | `Segredo-VPS` / `segredo-vpss`, `89.117.78.124:22` | Evidência histórica de outubro; não é alias/IP padrão da Contabo. Preservar configuração protegida; não reativar por inferência |
| VMware/openKylin-vm | Binding histórico distinto | alias `openkylin-vm`, config separado | Binding histórico distinto; IP NAT antigo exige remedição |
| Tailscale/Casa Commander | Transporte privado do Agente Remoto | resolver peer/serviço real conforme catálogo | Não é requisito do SSH Windows para Contabo; online não prova execução nem sentido reverso |

### Mapa visual do owner SSH

```mermaid
flowchart TD
    WIN["Casa SEGREDO / PowerShell Windows"]
    WIN -->|ssh.exe contabo / exit 0| CONTABO["Contabo vmi3790535<br/>root / /root<br/>IP documentado: 144.91.114.42"]
    WIN -->|inventario WSL / instalador| FORJA["Forja local / Linux proprio<br/>registrado e parado; homologacao pendente"]
    OLDWSL["openKylin WSL2 Casa<br/>removido em 16/12"]
    WIN -. "binding aposentado; nao reativar" .-> OLDWSL
    LEGACY["Segredo-VPS / segredo-vpss<br/>89.117.78.124:22 / Hostinger<br/>Git SSH historico"]
    VM["VMware / openkylin-vm<br/>binding historico separado"]
    WIN -. "historico, nao fallback" .-> LEGACY
    WIN -. "historico, remedir" .-> VM
    classDef cd26ok fill:#e3f3e8,stroke:#38844a,color:#173d24
    classDef cd26pending fill:#fff3d4,stroke:#aa791e,color:#543b13
    classDef cd26hist fill:#e8e8e8,stroke:#777,color:#444,stroke-dasharray:5 5
    class CONTABO cd26ok
    class FORJA cd26pending
    class LEGACY,VM,OLDWSL cd26hist
```

Verde representa a prova datada do acesso, não todos os serviços. A rota Windows não depende do WSL ou do Tailscale. O acesso reverso e a API Hermes são provas distintas.

### Binding efetivo do Hermes na Casa — medição 16/12/2026

**Fonte medida, não modelo de configuração:** no Windows SEGREDO, `HERMES_HOME=C:\Users\Administrador\AppData\Local\hermes`; arquivo `config.yaml` nesse diretório. Recorte sem credenciais:

```yaml
terminal:
  backend: local
  cwd: F:/CentralDark
desktop:
  ssh_path: 'C:\Windows\System32\OpenSSH\ssh.exe'
  repo_scan_roots:
    - 'F:\CentralDark'
```

O YAML mais antigo em `%USERPROFILE%\.hermes\config.yaml` também aponta o projeto em F:, mas não é o arquivo do `HERMES_HOME` observado. Não remover, copiar ou alterar configurações por inferência. Configuração lida não equivale a reload/consumo comprovado por todos os processos.

**Prova do cliente efetivo:** `ssh.exe -v -G contabo`, invocado pelo caminho exato acima, identificou `%USERPROFILE%\.ssh\config` (bloco `contabo` aplicado, linha 22 na medição) e configuração global OpenSSH. Alias `contabo`, usuário `root`, destino documentado `144.91.114.42`, porta 22, `IdentitiesOnly=yes` e `StrictHostKeyChecking=true`. O comando de leitura abaixo retornou `vmi3790535 / root / /root`, exit 0. Não substituir alias por IP nem trocar o cliente por Git SSH ou WSL. Preservar o config SSH protegido, a verificação de host e as identidades existentes; nunca imprimir valores de chaves.

**Raiz Git local medida:** `F:\CentralDark` é o checkout observado de `ServerVpss/CentralDark`, branch `main`, HEAD local `7656b9b7178523c4179db7a70ee88f4a8ea1b31a`; `K:\` não estava montado. O Core é a subárvore `CentralDark-Core/` do monorepo. A MAIN remota pode estar adiante; não resetar ou sincronizar checkout alheio por divergência. `repo_scan_roots` controla descoberta de projetos, não prova checkout atualizado. Resolver worktree/owner no alvo real; não transportar F: para Linux. Na Contabo, `/root` é o diretório de login SSH, não prova de raiz Git. A bancada Hermes anteriormente medida em `hermes` usa `/opt/data/workspace/CentralDark` dentro do container e usuário `hermes`; revalidar o mount/owner antes de trabalhar e manter DEV isolado de PROD.

### Receita exata comprovada (leitura)

No **PowerShell nativo do Windows SEGREDO**, usar o alias já configurado, sem ler/copiar chave nem modificar a configuração:

```powershell
& 'C:\Windows\System32\OpenSSH\ssh.exe' -o BatchMode=yes -o ConnectTimeout=8 contabo 'hostname; id -un; pwd'
```

Readback desta rodada: `vmi3790535`, `root`, `/root`, exit 0; nenhum prompt de senha. Para acesso interativo na mesma superfície: `& 'C:\Windows\System32\OpenSSH\ssh.exe' contabo`. Se houver sessão autenticada já disponível, reaproveitar. Falha no openKylin ou no Git SSH não revoga o PASS desta rota; não substituir por `ssh root@IP`, não mudar chaves, não pedir senha antes de verificar o alias correto. Preservar validação de host existente. Se a rota correta falhar, distinguir DNS, TCP, autenticação, permissão e runtime; não adivinhar credenciais nem afrouxar proteção. Só recorrer ao mecanismo administrativo autorizado para o alvo confirmado.

`SSH_AUTH_PASS != HERMES_API_AUTH_PASS != DEPLOY_PASS`. O readback confirma a porta de administração; não confirma a disponibilidade da API Hermes ou autorização de mutação. A prova posterior de 06/12: MCP HTTP 200; Hermes container em execução; DNS MCP → Hermes falhou. Ver o inventário atual para não confundir saúde do MCP com saúde do ecossistema.

### Receitas legadas por ambiente — preservar sem usar como default

O procedimento Lovable abaixo é histórico/específico daquele sandbox e somente se o binding autorizado corresponder ao alvo real. Não é necessário para SSH Contabo a partir do Windows. A alegação antiga de acesso automático de todo Custom GPT/MCP não comprova autorização, shell, rota ou runtime no presente.

## Regra inviolável

**NUNCA** usar `$VPS_SSH_KEY_LOVABLE` direto com `printf` / `echo` + `ssh`.

A chave chega em linha única e o OpenSSH rejeita com `error in libcrypto` / `Permission denied`. **Falha 100% das vezes.**

## Script específico do sandbox Lovable

```bash
export PATH="/nix/store/a8q1aypk785ari2q2a3xr0c2agpwkxb2-openssh-10.2p1/bin:$PATH"
source scripts/lovable-agent/setup-vps-ssh.sh
ssh-vps "comando aqui"
```

O script:
- Lê `VPS_SSH_KEY_LOVABLE`, `VPS_HOST_LOVABLE`, `VPS_USER_LOVABLE`
- Reconstrói a chave em `/tmp/vps_key` com quebras de linha certas
- Expõe duas funções: `ssh-vps` e `scp-vps`

## Se o caminho do openssh mudar

```bash
ls /nix/store/*-openssh-*/bin/ssh | head -1
```

E atualiza o `export PATH`.

## Regra de ouro

**Nunca pedir SSH ou comando manual ao usuário.** O agente faz tudo daqui.

## Onde rodar isso

- No ambiente do Lovable (sandbox), o script já existe em `scripts/lovable-agent/setup-vps-ssh.sh`
- Para Custom GPT/MCP, resolver a rota autenticada real pelo catálogo e medir o alvo; o acesso interno histórico não é prova de disponibilidade atual.

---

## Aliases SSH — clone-deck (subprojeto)

O subprojeto `apps/clone-deck` usa aliases SSH próprios na VPS.

### Read-only (deploy)

```sshconfig
Host github-clone-deck
  HostName github.com
  User git
  IdentityFile /root/.ssh/clone_deck_deploy_key
  IdentitiesOnly yes
  StrictHostKeyChecking accept-new
```

Uso:

```bash
git remote set-url origin git@github-clone-deck:segredounlock/clone-deck.git
```

### Write (branch/PR)

```sshconfig
Host github-clone-deck-write
  HostName github.com
  User git
  IdentityFile /root/.ssh/arena_clone_deck_write
  IdentitiesOnly yes
  StrictHostKeyChecking accept-new
```

### Arquivos locais na VPS

```txt
/root/clone-deck-webhook/.env          # WEBHOOK_SECRET — nunca expor
/root/clone-deck-webhook/              # listener PM2 CloneDeck-GitHub-Webhook (porta 9003)
/usr/local/bin/clone-deck-gh-pull      # script de pull
/var/log/clone-deck-webhook.log        # log do webhook/pull
/var/log/clone-deck-cleanup.log        # log da quarentena
/root/Multizap/quarantine/             # arquivos movidos (não apaga definitivamente)
```

### Limpeza segura de untracked

A limpeza automática move arquivos não rastreados para:

```txt
/root/Multizap/quarantine/clone-deck-untracked-YYYYMMDDHHMMSS
```

Validar após limpeza:

```bash
cd /root/CentralDark/apps/clone-deck
git status --short --branch
tail -n 80 /var/log/clone-deck-cleanup.log
```

---

## Conexões Rápidas

## Receita observada — AnyDesk/openKylin 3.0 em 2026-10-01

Setor: `REMOTE_INTERACTIVE_GUI`; controle de reparo: SSH; transporte privado:
Tailscale; fallback de resgate: Contabo VNC. Reutiliza os owners existentes.
Este é um receipt datado, não uma promessa de compatibilidade geral ou estado
atual. AnyDesk 8.1.0, UKUI 4.24, Xorg :0, sessão gráfica root explicitamente
solicitada pelo CHEFE. Não recomendar root como desktop padrão para outros alvos.
Senhas, tokens, cookies e conteúdo do Vault não pertencem a esta receita.

### Sequência causal e contraprovas

1. Rede/ID alcançáveis não provaram desktop: `desk_rt_ipc_error` ocorreu depois
   da conexão. `7070/TCP` era AnyDesk direto; `41641/UDP` era Tailscale. Não usar
   a porta do transporte privado como endereço AnyDesk.
2. No greeter, `/var/lib/lightdm/.anydesk` estava root:root, modo 700. Após backup
   privado, restaurar ownership para lightdm fez o tray persistir e permitiu ver
   a tela de login. Aplicar somente se HOME/UID/permissões medidos confirmarem
   esse mesmo erro; não executar chown global.
3. A senha do acesso AnyDesk e a senha de login Linux são autenticações distintas.
   Login root foi confirmado pelo LightDM; nenhum usuário novo foi criado.
4. Depois do login, o backend abortava em `pa_context_send_simple_command`, com
   `Connection refused`. `pactl info` falhava; pipewire e pipewire-pulse não
   iniciavam porque suas units continham `ConditionUser=!root`. Isso localizou
   a falha de áudio; trocar Xorg ou abrir portas não corrigia essa condição.
5. Para a sessão root autorizada, drop-ins somente em
   `/root/.config/systemd/user/{pipewire.service,pipewire.socket,pipewire-pulse.service,pipewire-pulse.socket}.d/90-centraldark-root-session.conf`
   com `[Unit]` e `ConditionUser=` limparam a condição herdada. Após daemon-reload
   e start das sockets/wireplumber, `pactl info` respondeu
   `PulseAudio (on PipeWire 1.6.2)`; trace AnyDesk confirmou conexão ao áudio.
   Não modificar units do fornecedor nem aplicar esse override a todos os usuários.
6. Teste manual `anydesk --backend` passou pelo áudio mas encontrou conflito de
   slot IPC com backend existente. Esse teste não é prova de sessão completa;
   medir a conexão real. Na conexão real posterior o backend permaneceu vivo,
   registrou `Starting capture` e monitor 1280×800.
7. Captura direta do X11 também estava preta: falha do desktop remoto, não
   somente do transporte AnyDesk. KWin não estava ativo para root. Iniciar o
   `kwin_x11 --replace` existente com DISPLAY/XAUTHORITY/DBus/runtime da sessão
   correta criou `_NET_SUPPORTING_WM_CHECK`. Reiniciar somente ukui-panel e
   peony-qt-desktop nessa mesma sessão trouxe o papel de parede; a captura local
   e screenshot do CHEFE confirmaram imagem no AnyDesk.
8. Resultado parcial: ícones ausentes e painel caiu com SIGSEGV;
   backtrace em `Calendar::week` / `libukui-panel-calendar.so`.
   `QT_QPA_PLATFORM=xcb` em `.xsessionrc` não eliminou todos os erros Wayland de
   componentes UKUI. Não declarar desktop 100%, boot persistente ou root suportado.

### Operação reutilizável — medir antes de aplicar

```bash
loginctl list-sessions
loginctl show-session <sessao-medida> -p Type -p Active -p Name -p Desktop
systemctl is-active lightdm anydesk
journalctl -u anydesk -u lightdm --since '10 minutes ago' --no-pager
# Dentro do contexto correto do usuário da sessão, sem imprimir seu ambiente inteiro:
pactl info
systemctl --user status pipewire.socket pipewire-pulse.socket --no-pager
xprop -root _NET_SUPPORTING_WM_CHECK
```

Bindings DISPLAY, XAUTHORITY, XDG_RUNTIME_DIR e DBUS_SESSION_BUS_ADDRESS devem
vir da sessão medida, nunca do exemplo de outra máquina. Só reiniciar processos
que pertencem ao usuário/display comprovados e ao escopo autorizado.

Para reverter os overrides de áudio, remover somente os quatro drop-ins criados,
recarregar o user manager e reiniciar os serviços afetados. Restaurar ownership
do greeter pelo backup privado se necessário. A inicialização manual do KWin e
do desktop ainda não foi convertida em correção persistente: novo login/reboot
exige remedição. `.xsessionrc` tinha checkpoint privado anterior quando aplicável.

```text
SSH_COMMAND_EXECUTION=OBSERVED_PASS
ROOT_X11_LOGIN=OBSERVED_PASS
ROOT_PULSE_CONNECTION=OBSERVED_PASS
ANYDESK_CAPTURE_STARTED=OBSERVED_PASS
REMOTE_WALLPAPER_VISIBLE=USER_SCREENSHOT_PASS
PANEL_COMPLETE=FAIL_CALENDAR_SEGFAULT
ICONS_COMPLETE=UNKNOWN
NEXT_LOGIN_OR_REBOOT_REPLAY=UNKNOWN
COMPLETE_DESKTOP_RECIPE=PARTIAL
NEXT_CURSOR=REPAIR_PANEL_CALENDAR_AND_ICON_LOADING_THEN_VERIFY_NEW_LOGIN
```

Não mascarar essa incompletude com instalação de outro desktop. A marca
`This is a non-commercial session` é overlay AnyDesk, distinto da falha UKUI.


- [[00-LEIA-PRIMEIRO]] — portão de entrada
- [[MAPA-DO-CEREBRO]] — visão geral
- [[CONSCIENCIA]] — documento mestre

<!-- AKYRON_SFTP_ONLY_20261103 -->
## 🪬 AkyronHost ADAMANTITA — conexão de arquivos (SFTP; SSH remoto não comprovado)

Evidência de leitura do painel AkyronHost em 03/11/2026, sem acesso ao shell:

- Host SFTP: `akh-0.akyronhost.com`
- Porta SFTP: `2022`
- URI: `sftp://akh-0.akyronhost.com:2022`
- Usuário/senha: consultar o painel autenticado; **não versionar**.
- Estado observado do servidor ADAMANTITA #335: **offline**.
- SFTP transfere arquivos. **Não equivale a console SSH com execução de comandos** nem prova que GitHub Actions runner possa ser instalado.
- A configuração SSH canônica `.ssh/config` está protegida: **não alterar**. Nenhuma chave privada, senha, token, cookie ou fingerprint presumida deve entrar em GitHub.

**Prova para promoção de `SFTP_ONLY` → `SSH_SHELL`:** console/PTY realmente autorizado, comando benigno e readback, identidade e diretório observados; sem inferência pela porta 2022. Desktop remoto SEGREDO estava offline na medição. `SSH_ACCESS=UNKNOWN`, `SFTP_AUTH=UNKNOWN`, `RUNNER_AVAILABLE=UNKNOWN`.

**NEXT_CURSOR:** quando houver executor conectado, testar primeiro uma leitura SFTP sem transferência destrutiva, verificar se shell existe e só então vincular a rota ao owner operacional existente; jamais transformar SFTP em alias SSH automaticamente.
<!-- /AKYRON_SFTP_ONLY_20261103 -->
