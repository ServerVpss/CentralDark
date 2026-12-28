---
title: "RUNBOOK — Perdi o acesso SSH da VPS"
date: 2026-07-27
tags: ["operacoes", "runbook", "acesso", "fail2ban", "guardiao"]
from: "Sessão de diagnóstico 2026-07-27 — acesso perdido de casa, timeout na porta 22"
---

# 🔑 Perdi o acesso SSH — o que fazer

> **Atualização operacional — 28/12/2026 (Bahia):** este documento preserva evidências históricas de outro ambiente. Para Contabo, ler primeiro o [mapa SSH vigente](../CONSCIENCIA/05-SSH-VPS.md#mapa-current-de-acesso--06122026-bahia). Na Casa SEGREDO, usar OpenSSH nativo Windows e o alias `contabo`. `Segredo-VPS` / `segredo-vpss` são bindings históricos da Hostinger, não alternativas da Contabo. Preservar os registros; não reexecutar comandos ou reutilizar caminhos, chaves e serviços antigos por semelhança de nome.

Runbook de recuperação. Escrito depois de um bloqueio real em 27/07/2026.
**Leia o diagnóstico antes de mexer em qualquer coisa** — na metade das vezes o
problema não é o servidor, é o comando digitado errado.

---

## Diagnóstico CURRENT — Contabo, revalidado 16/12/2026

1. Ler [mapa SSH vigente](../CONSCIENCIA/05-SSH-VPS.md#mapa-current-de-acesso--06122026-bahia). Na Casa, executar a sonda BatchMode com `& 'C:\Windows\System32\OpenSSH\ssh.exe' -o BatchMode=yes -o ConnectTimeout=8 contabo 'hostname; id -un; pwd'` no PowerShell nativo Windows. O executável é o mesmo de `desktop.ssh_path` no YAML efetivo do Hermes na Casa; o alias vem de `%USERPROFILE%\.ssh\config`. A prova de 16/12 retornou `vmi3790535 / root / /root`, exit 0 sem prompt. Reutilizar sessão/identidade existente.
2. Se falhar, separar resolução do alias/DNS, TCP, autenticação, permissão e execução. O openKylin WSL2 da Casa foi removido; não reinstalar nem usar o antigo alias como alternativa. O checkout Windows observado é `F:\CentralDark`; K: não estava montado. Falha de um cliente antigo não é falha do alias Windows. Porta 443 aberta e 22 fechada não provam ban: medir a causa antes de tocar firewall/fail2ban.
3. Se a rota correta estiver realmente indisponível, usar apenas console administrativo autorizado do provedor atual Contabo e/ou mecanismo EasyPanel do owner existente conforme escopo; não pedir senha por tentativa no cliente errado. Não usar hPanel Hostinger, bot, IP legado ou whitelist permanente como default. Confirmar a identidade do host, preservar credenciais e fazer readback de SSH. SSH PASS não confirma health/autenticação Hermes.
4. Para Docker/EasyPanel conferir o [mapa atual de runtime](../../infra/easypanel/README.md#snapshot-current--06122026); não reiniciar PM2, Caddy ou processos de outro alvo.

## Registro histórico — recuperação Hostinger, 27/07/2026

Todo o procedimento a seguir, incluindo Guardião, hPanel, aliases antigos, IP allowlist, PM2 e portas de gateway, pertence ao incidente de julho. Preservado como evidência, **não é receita atual da Contabo**. Não executar desbloqueios, alterações de firewall, whitelist ou restart a partir deste registro sem medir o owner real e obter a autorização aplicável.

## ⚡ Diagnóstico em 3 passos (histórico)

Rode na sua máquina, nessa ordem. Cada passo elimina uma causa.

### 1. A VPS está viva?

Pergunte o `mcp_status` ou `deploy_status` pelo MCP. Se responder, a VPS está
ligada e com rede. **Servidor caído não é a causa** — pule pro passo 2.

### 2. Sua internet chega na VPS?

```powershell
Test-NetConnection -ComputerName <IP-da-VPS> -Port 443
Test-NetConnection -ComputerName <IP-da-VPS> -Port 22
```

Interprete assim:

| 443 | 22 | Significa |
|---|---|---|
| ✅ | ✅ | A rede está ok — o problema é chave/usuário/alias |
| ✅ | ❌ | **Você foi bloqueado.** Fail2ban ou firewall. Vá pro caminho A |
| ❌ | ❌ | Firewall geral, VPS fora, ou sua operadora |

> A porta 443 abrir e a 22 não é a **assinatura clássica de ban**. Se fosse
> problema de rede ou de servidor, as duas cairiam juntas.

### 3. Você está digitando o comando certo?

⚠️ **Armadilha real que já custou tempo:** a máquina de casa **se chama `SEGREDO`**.
Se você digitar `ssh dandan@segredo`, o SSH tenta conectar **na própria máquina**
(rede local), não na VPS. Dá timeout e parece bloqueio — mas não é.

No incidente histórico da Hostinger, o alias estava no `~/.ssh/config`. O comando abaixo é registro de julho, não receita da Contabo:

```
ssh Segredo-VPS
```

Na Hostinger daquele incidente, `Segredo-VPS` incluía o usuário `root`. Para Contabo, use somente o diagnóstico CURRENT acima.

---

## 🅰️ Caminho A — Desbloquear pelo Telegram (preferido)

Funciona **mesmo com o SSH trancado**, porque não passa pela porta 22.

1. Abra o **`@Guardiaonotify_bot`** no Telegram
2. Mande `/start`
3. **🔓 Liberar acesso**
4. **🌐 Liberar IP**
5. Cole o seu IP público e envie

Para descobrir seu IP público:

```powershell
(Invoke-RestMethod "https://api.ipify.org?format=json").ip
```

### 🌐 Liberar IP vs ♻️ Só unban IP

Os dois aparecem. A diferença importa:

- **🌐 Liberar IP** → tira o ban **e** põe na lista de confiança (`ignoreip`).
  Não bane de novo. **Use este.**
- **♻️ Só unban IP** → só tira o ban agora. Errou a chave 2×, bane de novo.

> O bot só obedece o **ADMIN_CHAT_ID**. Ninguém além do dono consegue liberar IP —
> nem outra IA, nem por fora. Por isso a ordem tem que sair do Telegram do dono.

---

## 🅱️ Caminho B — Console do provedor (se o bot não responder)

Se o `CentralDark-GuardiaoBot` estiver fora do ar, sobra o terminal via navegador:

1. **hPanel da Hostinger** → seu VPS → **Browser terminal** / Console
2. Entra direto no servidor **sem usar a porta 22**
3. Lá dentro dá pra soltar o IP e revisar o firewall

Confira também se o **Firewall da Hostinger** (no painel) não está bloqueando a 22.
Às vezes o bloqueio está lá, e resolve em dois cliques — sem terminal nenhum.

---

## 🔁 Por que isso vai acontecer de novo

O IP de internet residencial é **dinâmico** — muda sozinho de tempos em tempos.
Quando muda, o IP novo não está na lista de confiança e você trava igual.

Não é defeito. É o esperado. O caminho A resolve em 30 segundos.

---

## 🧭 Pegadinhas que já queimaram tempo

| Armadilha | Realidade |
|---|---|
| `ssh segredo` | Conecta na **própria máquina** — o PC de casa se chama `SEGREDO` |
| `dandan@` | O usuário da VPS é **`root`** |
| `api.centraldark.com` | O domínio tem **dois L**: `centralldark.com` |
| "PM2 diz online, logo tá bom" | `online` ≠ respondendo. Teste a porta de verdade |
| "A VPS caiu" | Se `/health` da API responde 200, ela não caiu |

---

## 🩺 Sinais de saúde que valem checar junto

Quando recuperar o acesso, confira — nesta ordem:

1. **`CentralDark-WebhookDeploy`** — se estiver `stopped`, **nenhum deploy chega
   na VPS**. É a causa-raiz de "commitei e não mudou nada". Comece por aqui.
2. **Quantos commits atrás** a VPS está do `main` (`deploy_status`).
3. **Processos com restart alto** — `ArsenalProxy` e `EliteHTTP` já bateram +5000.
   Restart nessa ordem de grandeza é crash-loop crônico, não instabilidade.
4. **Healthcheck do gateway** — ele testa a porta `8080`, mas o processo sobe na
   `8082`. O painel acusa erro mesmo com a API pública funcionando (falso alarme).

---

## ✅ Teste final (histórico Hostinger)

Depois de liberar, confirme que abriu **antes** de comemorar:

```powershell
Test-NetConnection -ComputerName <IP-da-VPS> -Port 22
ssh Segredo-VPS
```

Se a porta 22 voltar a responder, acabou.

---

**Regra de ouro:** o Guardião é a última porta de entrada quando o SSH cai.
Nunca mexa nele sem ter o SSH funcionando — se ele quebrar junto, não sobra caminho.
