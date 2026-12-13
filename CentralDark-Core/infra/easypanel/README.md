# EasyPanel — Contabo

## Descoberta portável de cofres — observação real de 09/12/2026

**Decisão do CHEFE:** localizar primeiro os cofres já observados, sem eleger automaticamente uma raiz definitiva nem copiar credenciais. O owner de inventário `scripts/vps/centraldark-vault-bootstrap-inventory.sh` oferece `--locate --status` (somente leitura), apoiado pelo helper reutilizável `scripts/vps/resolve-vault-paths.py`. `scripts/mcp-restart-with-env.sh --locate-only` e `scripts/vps/hydrate-provider-secrets.sh --locate-only` usam o mesmo resolvedor. Localização não reinicia PM2/Docker nem hidrata variáveis.

**Âncoras relativas, resolvidas no runtime:** diretório real do script → `CentralDark-Core/` e raiz Git; `HOME`/`CENTRALDARK_HOME`; `XDG_CONFIG_HOME`; `CENTRALDARK_SYSTEM_ROOT` (raiz do sistema, padrão `/`). O catálogo usa caminhos relativos a essas âncoras: `etc/easypanel/centraldark-private/`, `etc/easypanel/projects/centraldark/mcp/code/`, `etc/centraldark/secrets/`, `CentralDark/secrets/`, `secrets/` e `apps/modulos/mcp/`. A saída absoluta é apenas o caminho resolvido exigido pelo SO/Compose, não um prefixo fixo de instalação.

**Escolha explícita sem mover nada:** `CENTRALDARK_VAULT_ROOT`, `CENTRALDARK_CORE_ROOT` (absoluto), `CENTRALDARK_GITHUB_ENV_FILE`, `CENTRALDARK_MCP_ENV_FILE`, `CENTRALDARK_MCP_PAIRING_ENV_FILE` e `CENTRALDARK_MCP_VALIDATOR_ENV_FILE` permitem acrescentar uma observação sem editar código; overrides relativos de arquivo são ancorados ao Core, não ao `cwd`. O resolvedor confere existência/legibilidade, deduplica symlinks, tenta outros candidatos se um faltar e não pesquisa diretórios arbitrários. Para `github`, exige atribuição não vazia de `GH_TOKEN` ou `GITHUB_TOKEN` **sem imprimir o valor**; presença não comprova validade. Para escrita de providers, prioriza cofre populado, bloqueia raízes distintas ambíguas e não cria outro cofre sem `CENTRALDARK_VAULT_CREATE=1` explícito.

**Contabo — medição read-only com o candidato, 09/12:** `mcp.env` e `mcp-pairing-public.env` encontrados em `/etc/easypanel/centraldark-private/`; `.mcp-session-validator.env` em `/etc/easypanel/projects/centraldark/mcp/code/`. O cofre geral `/etc/centraldark/secrets` e os legados `/root/CentralDark/secrets`, `/root/secrets` não foram encontrados; nenhuma atribuição GitHub foi encontrada entre os candidatos autorizados. A documentação de 19/10 que afirmava um symlink único é histórica, não prova do runtime atual. **Nenhuma credencial foi exibida, criada, copiada ou alterada.** O Compose produtivo continua consumindo seus `env_file` existentes; este delta não troca sua configuração.

**Provas do candidato:** `bash -n` nos três consumidores, `python3 -B tests/test_vault_path_discovery.py` **27/27 PASS** na Casa (arquivos sintéticos, realocação de instalação, precedência, ausência, symlinks, ambiguidade, PM2 simulado sem `source/eval`, hidratação isolada e não criação), duas mutações deliberadas detectadas e readback somente leitura na Contabo com três arquivos de serviço localizados. Publicação na MAIN e consumo por runtime instalado são provas distintas; `GITHUB_TOKEN`/autenticação permanecem pendentes até configuração e teste autorizados.

**Expansão de domínio — descoberta nativa Hermes:** o resolvedor compartilhado consulta primeiro os metadados do Dashboard Hermes (`GET /api/env`, owner `hermes_cli/web_routers/config_env.py`) quando o consumidor possui um vínculo explícito autorizado: `CENTRALDARK_HERMES_DASHBOARD_URL` (loopback ou origem HTTPS canônica) e `CENTRALDARK_HERMES_DASHBOARD_BEARER` (credencial de sessão provisionada pelo owner da autenticação do Dashboard; não criar nem copiar uma chave por inferência). A consulta não segue redirects, não enumera perfis e retorna exclusivamente o estado dos nomes solicitados (por padrão `GH_TOKEN` e `GITHUB_TOKEN`). `--hermes-status --credential-name NOME` oferece consulta isolada; `--status` mantém o mapa físico existente e acrescenta `hermes`. Inventário: `--locate --hermes-status`; hidratação e PM2: `--hermes-status`. `CONFIGURED` significa somente que a API nativa declarou a variável configurada naquele perfil; não prova valor utilizável, autenticação no provedor, origem externa de segredo nem presença de arquivo local. Os modos de escrita/restart e `--file` continuam independentes. Nenhuma chamada de reveal, exportação de segredo, descoberta de perfis ou envio de chave de API de Runs ao Dashboard. Para consumo nativo, usar a capacidade já autorizada do Hermes no perfil próprio e o [contrato oficial de secrets](https://hermes-agent.nousresearch.com/docs/user-guide/secrets); plugins mantêm o escopo de `agent.secret_scope`, skills declaram somente requisitos próprios permitidos. A adoção viva exige teste no destino; não alterar o Compose ou o serviço produtivo por este delta.


## Restart do MCP produtivo — medição de 08/12/2026 (BRT)

O MCP produtivo é gerenciado pelo EasyPanel; o restart automático é controlado pelo Docker. Medição somente leitura via Casa SEGREDO → SSH nativo Windows (`contabo`) → host `vmi3790535`: contêiner `centraldark_mcp-mcp-1`, `State.Status=running`, `HostConfig.RestartPolicy.Name=unless-stopped`, `RestartCount=0`. EasyPanel ativo; `docker compose ls` confirmou `centraldark_mcp` em `running(1)` com os dois manifests existentes em `/etc/easypanel/projects/centraldark/mcp/code/`. O projeto `centraldark_mcp_dev` também apareceu em `running(1)`, com override DEV adicional; não confundir os destinos.

Prova: `docker inspect --format={{.HostConfig.RestartPolicy.Name}} centraldark_mcp-mcp-1`, consultas equivalentes de `RestartCount` e `State.Status`, `docker ps --filter name=easypanel` e `docker compose ls`; exit 0 na rodada corrigida. Nenhum restart foi provocado. Monitoramento de eventos de restart pela interface EasyPanel permanece não testado. O script [`mcp-restart-with-env.sh`](../../scripts/mcp-restart-with-env.sh) reinicia somente o MCP legado PM2, não o MCP produtivo Docker/EasyPanel. Reutilizar o consumidor real na integração dos cofres. Fio: [PR #1977](https://github.com/ServerVpss/CentralDark/pull/1977).

## Atualização 07/12/2026 — recuperação do login Hermes

O Dashboard produtivo ativo está no próprio contêiner do Hermes, serviço S6 `/run/service/dashboard`, porta 9119, alias interno `centraldark-hermes-active` observado. Para redefinição necessária da senha basic, seguir [a receita canônica verificada na Contabo](../../docs/DOMINIOS/API-CENTRALDARK.md#recuperacao-da-senha-do-dashboard-hermes-na-contabo). O hash no ambiente S6 tem precedência sobre o YAML; não iniciar o contêiner de Dashboard separado, não reiniciar o Gateway inteiro nem recriar o contêiner para reset. O CHEFE confirmou o método funcionando em 07/12. O snapshot de 06/12 abaixo permanece histórico daquela medição.

## Snapshot CURRENT — 06/12/2026

### DEV CASA / PROD CONTABO — equivalência funcional e baseline preservada (06/12/2026)

Decisão do CHEFE: **DEV CASA** é o nome preferencial do servidor Linux local (aliases históricos: Forja, VPS Local, VPS da Casa, Casa no contexto de servidor); **PROD CONTABO** é o destino externo independente. Ver [RULES](../../RULES.md) e [mapa SSH](../../docs/CONSCIENCIA/05-SSH-VPS.md). Instalar, desenvolver e comprovar primeiro em DEV CASA. A promoção pelo Git ou por artefato/SSH comprovado preserva origem Git, versão anterior, configuração específica do destino, backup/reversão, teste e readback. Não confundir igualdade funcional com igualdade física.

| Medição real em 06/12 | DEV CASA (SEGREDO) | PROD CONTABO (vmi3790535) |
| --- | --- | --- |
| Runtime | openKylin 3.0, kernel 6.6.114.1 WSL2 | Ubuntu 24.04.5 LTS, kernel 6.8.0-147-generic |
| Checkout observado | /var/mnt/f/CentralDark, HEAD 7656b9b71785 | /srv/centraldark/source, HEAD f65c8c21438e |
| Docker / Compose | 24.0.7 / 2.40.3+ds1-ok1 | 29.10.1 / 5.8.0 |
| EasyPanel / Traefik | 1/1 / 3.7.13 | 1/1 / 3.7.13 |
| Projetos EasyPanel | centraldark-agent, centraldark-mcp, centraldark-status | centraldark-agent, mcp, status |
| Portas observadas | 3000, 443, 9119; 8443 recusada, 2053 não observada | 3000, 443, 9119, 8443 (Node), 2053 (Docker), 9100 loopback |
| Caminhos comuns | /etc/easypanel, /etc/easypanel/traefik/config, /etc/easypanel/projects/centraldark, /var/lib/docker | mesmos |
| /etc/centraldark | ausente | presente |

**Baseline PROD a preservar:** DNS A de `easypanel.centralldark.com` aponta para 144.91.114.42, proxy ativo; regra de origem `centraldark_easypanel_contabo_8443` ID `1fcfc95db6504c40a1891fd07cd0a52b` limita o host exato à porta HTTPS 8443; SSL Full (strict); Cloudflare Access preservado. Testes em 06/12 às 23:19 UTC: host correto HTTP 302 Access (não comprova login/backend autenticado), host digitado `easypainel.centralldark.com` HTTP 525 e sem registro exato/regra dedicada; HTTPS local 8443 alcançou validação de certificado, mas curl local retornou 60 (cadeia de confiança não comprovada). Não tratar 302 como prova integral. DNS `dev.centralldark.com` permanece no túnel da Casa, não redirecionar o domínio produtivo. IP DEV observado 172.29.96.181 é efêmero, nunca default fixo de instalação. Nenhuma mutação de runtime/Cloudflare nesta medição.

**Próximo delta do instalador existente:** resolver o owner do listener Node 8443 e a receita 2053, reconciliar nomes lógicos/aliases dos serviços e caminhos parametrizados, medir compatibilidade de toolchain, testar em DEV CASA e comprovar reversão antes de qualquer promoção. Não clonar segredos, volumes, chaves, configs geradas ou abrir portas públicas por inferência. Não aplicar o snapshot histórico como instalação integral. `DEV_CASA_PARITY=PENDING`; `PROD_BASELINE_PRESERVED=OBSERVED`; `FULL_RESTORE_TEST=PENDING`.

Readback real via SSH nativo Windows, alias `contabo` (host `vmi3790535`, root, /root, exit 0, sem prompt). IP de origem documentado: `144.91.114.42` ([owner de domínios](../../docs/DOMINIOS/API-CENTRALDARK.md)); usar o alias verificado, não IP fixo como fallback implícito. [Mapa SSH](../../docs/CONSCIENCIA/05-SSH-VPS.md#mapa-current-de-acesso--06122026-bahia).

| Componente | Binding observado | Estado 06/12 |
| --- | --- | --- |
| MCP produção | Compose `centraldark_mcp`, serviço `mcp`, contêiner `centraldark_mcp-mcp-1`, ID curto `593e6ff0fc56` | Em execução; HTTP 200 em `http://127.0.0.1:9100/health` |
| Imagem MCP | `centraldark/mcp:1cdb8f8-owner-binding`, ID `sha256:c6f4b47cfc6c979772c961d60e3da2b2994bf6b7353ce20fbbc80225bddbab0d` | Imagem declarada no Compose e imagem local correspondem ao contêiner; identidade integral com MAIN não comprovada |
| MCP DEV | `centraldark_mcp_dev-mcp-1`, imagem `centraldark/mcp:dev-corepath-c436df97` | Em execução; não é produção |
| Hermes nativo | serviço Swarm `centraldark_centraldark-agent`; tarefa observada `centraldark_centraldark-agent.1.urs6ut38hhssjfx1yoj7zo4ui`; imagem `centraldark/hermes:a45f6148-login-ptbr-candidate` | Em execução; disponibilidade/autenticação da API não inferidas de docker ps |
| Redes | MCP em `centraldark_mcp_default` + `easypanel`; tarefa Hermes observada entre os membros de `easypanel` | Associação confirmada; DNS interno ao nome `centraldark_centraldark-agent` retornou EAI_AGAIN / ENOTFOUND |
| URL do Hermes | alvo contratado `http://centraldark_centraldark-agent:8642` | Binding ausente no MCP; health não alcançado nesta rodada; não promover como rota saudável |
| Outros serviços observados | `centraldark_status` (tarefa Swarm), `centraldark-instinto-superior-web`, `centraldark-panel-edge`, `centraldark-mcp-cloudflared`, `centraldark-mcp-dev-cloudflared`, `centraldark-cockpit-dev`, `centraldark-hermes-8643-bridge` | Processos/contêineres em execução; portas e health individuais não medidos; nome não prova endpoint |
| Dashboard Hermes separado | `centraldark-hermes-dashboard` | Exited (143); não iniciar outro motor por causa deste inventário |

### Topologia observada (Mermaid)

```mermaid
flowchart TD
    SSH["Casa Windows: ssh.exe contabo"] --> HOST["Contabo vmi3790535"]
    subgraph EP["EasyPanel / Docker - medicao 06/12"]
        BASE["docker-compose.yml"]
        OVERRIDE["docker-compose.override.yml"]
        BASE --> PROD["centraldark_mcp-mcp-1<br/>imagem 1cdb8f8-owner-binding"]
        OVERRIDE --> PROD
        PROD --> HEALTH["127.0.0.1:9100/health<br/>HTTP 200"]
        DEV["centraldark_mcp_dev-mcp-1<br/>ambiente separado"]
        NET["Rede easypanel<br/>membros observados"]
        LOCALNET["centraldark_mcp_default"]
        H["centraldark_centraldark-agent<br/>Swarm: container UP"]
        PROD --- NET
        PROD --- LOCALNET
        DEV --- NET
        H --- NET
        PROD -. "URL ausente / DNS ENOTFOUND" .-> H
        API["Hermes API :8642<br/>health e auth pendentes"]
        H -. "contrato privado" .-> API
    end
    HOST --> EP
    classDef cd26ok fill:#e3f3e8,stroke:#38844a,color:#173d24
    classDef cd26pending fill:#fff3d4,stroke:#aa791e,color:#543b13
    classDef cd26hist fill:#e8e8e8,stroke:#777,color:#444,stroke-dasharray:5 5
    class HEALTH,SSH cd26ok
    class API cd26pending
```

A associação a uma rede Docker não confirma resolução DNS ou API. Nenhuma seta pública, porta ou listener novo foi criado.

### Compose efetivamente consumido pelo MCP produtivo

Diretório de trabalho obtido das labels Docker: `/etc/easypanel/projects/centraldark/mcp/code`. São **dois** arquivos, nesta ordem:

| Arquivo vivo | SHA-256 na medição |
| --- | --- |
| `docker-compose.yml` (YAML, serviço mcp, imagem acima) | `604028d6fe6b41c49efcd78436c5089fa2847c012d68891a438bb131c00b0a99` |
| `docker-compose.override.yml` (JSON, sem seção do serviço mcp) | `5f923788e1bc2549a058186f8760d69681857d30b20e798e0d736d26dda20ccf` |

Compose 5.8.0; config --quiet PASS usando projeto e ambos os arquivos. Nenhum deles declarava CENTRALDARK_HERMES_API_URL; o ambiente do contêiner também retornou MISSING. Não executar o Compose versionado antigo como substituição integral: resolver labels atuais, preservar override, imagem, volumes, redes, referências privadas e configuração do painel. A alteração de URL preparada no PR #2236 (commit d082a86c34cb) ainda não está aplicada; o DNS precisa de diagnóstico autorizado antes de declarar o vínculo funcional. A última sondagem adicional foi bloqueada pelo controle da ferramenta e não foi executada; não contornar a recusa.

Não houve alteração, restart, recriação, exposição de porta, leitura de valores de credencial nem deploy nesta medição. IDs, hashes, status e portas são evidência datada, não constantes para futuras execuções. A raiz Git no host foi observada em 29/11 no snapshot abaixo; não revalidada em 06/12.

## Snapshot histórico de infraestrutura (2026-11-29, UTC)

Host observado: `vmi3790535`. Checkout limpo `/srv/centraldark/source`, branch `main`, revisão `c32d9b50c65cb2611e61a504e0be35133018f653`. Git 2.43.0, Supabase CLI 3.4.0 (instalação comprovada, autenticação não medida nesta etapa).

| Arquivo versionado | Origem viva | Evidência |
| --- | --- | --- |
| [traefik/centraldark-api.yaml](traefik/centraldark-api.yaml) | `/etc/easypanel/traefik/config/centraldark-api.yaml` | Cópia exata; SHA-256 `677d7a697086d40b8127e9db2a1ded1437126ab0412d35ec1c934a9057e4ef7a`; blob Git `6dd9b0b301ec5389e414fd9ca83bc7c077e26b6c` |
| [mcp/docker-compose.yml](mcp/docker-compose.yml) | `/etc/easypanel/projects/centraldark/mcp/code/docker-compose.yml` | Representação JSON válida como YAML, obtida por parse estrutural do arquivo fonte; SHA-256 da origem `2c2f946e67a5687905e3fbc7768106a0fb238f42ba14f233d16a303fde98f88b`; blob da receita normalizada `56a4b870d38e8e455bd83bc187be8bf5baacb989` |
| [network/contabo-private.nft](network/contabo-private.nft) | `/etc/centraldark/contabo-private.nft` | Cópia exata; SHA-256 `b3cf9e59800a013ae11d8a0f5283488e34d348d52232e7df972180a701c3f060`; blob Git `c10bf9c988a18dc59e2dbb07e677368164f83b48` |

O `docker-compose.yml` da raiz do repositório já é versionado. Sua cópia nas fontes EasyPanel de `centraldark-agent` e `status` bateu byte a byte com a origem Git: SHA-256 `cf2cd030fcb516e904a422eb64619164636db3724199c912fa2883f072bcf9ad`. Não duplicar esse arquivo.

O `main.yaml` do Traefik é gerenciado pelo EasyPanel; referência de drift, sem exportar o conteúdo gerado: SHA-256 observado `c6c539c98ea0e348dbd3a768cc71e826719f0f80b2dd745267264a6887396141`. Não substituir a configuração gerada do painel por uma cópia manual.

## Runtime observado

- `centraldark_centraldark-agent`: 1/1; contêiner observado `57bd8517c0ee`, imagem `easypanel/centraldark/centraldark-agent:latest`. Stamp runtime fallback com SHA zerado: origem do binário ainda UNKNOWN.
- `centraldark_hermes`: 0/0; preservar, não iniciar outra instância.
- `centraldark_status`: 1/1.
- `easypanel-traefik`: 1/1, Traefik 3.7.13.
- MCP: projeto Compose `centraldark_mcp`, serviço `mcp`, imagem `centraldark/mcp:b4bd434d-durable-candidate`, contêiner observado `b04a9376bf5c`. Porta 9100 apenas em loopback no host; alias interno `centraldark-mcp-api` na rede EasyPanel; volume externo existente `centraldark-mcp-stage-data`. Receita mantém read-only, cap_drop ALL e no-new-privileges.

Os caminhos `env_file` e `keyFile` são apenas referências locais de infraestrutura. Valores dos arquivos de ambiente, chaves privadas, sessões, volumes e credenciais NÃO foram exportados. O manifesto de origem do EasyPanel e a configuração estática do entrypoint `cdapi` continuam gerenciados pelo painel/host; o snapshot dinâmico isolado não é uma instalação completa nem autorização de aplicação.

## Promoção

Reutilizar a [receita canônica de operações](../../.agents/skills/centraldark-operational-method/Skills/centraldark-ops/SKILL.md#easypanel-promover-da-casa-para-a-contabo), [sincronizador existente](../../scripts/vps/auto-sync-main.sh) e o [gerador de stamp nativo](../../../scripts/write_install_stamp.py). Preparar o SHA autorizado fora do contêiner e atualizar só o serviço afetado. Preservar projeto/volume e impedir escritores concorrentes. Não executar o Compose aqui para abrir outra stack. Antes de aplicar as regras nft, conferir interfaces, portas, lista de IPs da Cloudflare vigente e reversão; não aplicar automaticamente este snapshot.

## Provas e limites

JSON do Traefik parseado; 15 caminhos distintos no router positivo; alias/porta correspondem ao Compose; negação padrão e negação de outros hosts preservadas. O Compose fonte foi parseado e projetado com os quatro valores de configuração não secretos e referências de ambiente. Hashes de Traefik/firewall conferidos. Provas HTTP prévias na mesma configuração: health/metadata 200, MCP anônimo 401, rotas não publicadas 418. Nenhuma aplicação, alteração de firewall, restart ou nova implantação nesta versionagem. O webhook de deploy segue pendente de assinatura, autorização de publicação e integração seletiva à esteira. A atualização automatizada e o stamp da imagem ativa seguem pendentes.

Fonte de política: [API-CENTRALDARK.md](../../docs/DOMINIOS/API-CENTRALDARK.md).

<!-- CD-INFRA-SUPABASE-20261212 -->
## Continuidade — Supabase próprio e composição dos serviços (12/12/2026 Bahia)

Medição somente leitura na Contabo `vmi3790535`, mesma missão [#2236](https://github.com/ServerVpss/CentralDark/pull/2236). Este snapshot complementa o inventário anterior; não altera domínio, credencial, serviço, rede ou banco. BOOT `1ae5dbb697ef`, LEIA `83aa6b6680be`.

- EasyPanel projeto `centraldark`: diretórios existentes `centraldark-mcp-commander`, `hermes`, `status` e `supabase`. O serviço com nome Commander executa efetivamente o MCP oficial (`service=mcp-centraldark`, v0.4.0, catálogo `164-35fbf22042c8`, 164 declaradas), imagem `centraldark/mcp:prod-dual-protocol-20261212`, Compose `centraldark_centraldark-mcp-commander`, health 200, loopback 9100 e alias `centraldark-mcp-api` na rede `easypanel`. DEV 9102 preservado. Não criar outro servidor oficial pelo nome do serviço; distinguir o executor Commander local e eventual backend remoto somente após mapear seus owners e responsabilidades.
- Supabase: origem Git `supabase/supabase`, checkout `6cf74b7e`, branch master, em `/etc/easypanel/projects/centraldark/supabase/code`. Compose em `docker/docker-compose.yml` validado, 11 serviços (db, realtime, rest, studio, supavisor, auth, imgproxy, storage, api-gw, functions, meta). Envoy v1.39.6, Postgres 17.6.1.136. Nenhum contêiner Supabase ativo nem imagem correspondente encontrada no inventário. `.env` é byte a byte igual ao exemplo; não iniciar com essa configuração. Portas 8000, 5432 e 6543 publicadas sem bind restrito; rede default própria. `https://supabase.centralldark.com` e sondas Auth/REST/Realtime/MCP retornaram HTTP 525. Host não encontrado no main.yaml do Traefik gerenciado; causa completa da falha TLS não comprovada. Não desabilitar validação TLS.
- Hermes: fonte `0f9e30d7d9` em `/etc/easypanel/projects/centraldark/hermes/code`; Compose gateway/dashboard válido, ambos network_mode host, bind em /opt/data; imagem declarada hermes-agent não presente localmente. Imagens CentralDark Hermes anteriores e volumes históricos existem; nenhum motor ativo observado. Preservar dados e reconciliar o owner do artefato antes de iniciar. Não restaurar uma instância adicional por inferência.
- Capacidade observada: 8 CPUs, RAM 24031 MiB total / 21930 MiB disponível, disco 229 GiB livre. Não constitui benchmark de carga.
- Identidade vigente: MCP usa `HUB_SUPABASE_URL` no projeto hospedado `lyoigsqluyktoclwdaft.supabase.co`. A instância própria não é réplica comprovada desse banco. Não trocar a origem/Auth, emitir novos tokens, importar dados nem executar migrações produtivas automaticamente. O candidato de contrato Commander permanece separado da implantação.

### Direção de integração (!ANTECIPAR)

Reusar os três Compose existentes, com fronteiras de rede explícitas. Rede EasyPanel overlay attachable já existente; conectar somente o gateway necessário por alias estável, mantendo PostgreSQL e componentes administrativos em rede privada. A interface pública do Supabase pode atender Auth/REST/Realtime pelo gateway HTTPS validado, sem publicar o banco nem o MCP administrativo. O MCP nativo do Supabase self-hosted não fornece OAuth 2.1 e deve permanecer acessível apenas por rota privada e autorizada ([documentação](https://supabase.com/docs/guides/self-hosting/enable-mcp)). Hermes pode consumir APIs/RPCs autorizadas do Supabase e, para manutenção, MCP privado com escopo limitado. A API/MCP oficial CentralDark mantém a autoridade da conta e reutiliza o adaptador Commander, sem credencial de serviço no desktop. EasyPanel continua o gerenciador do deploy, não o intermediário obrigatório das chamadas. Adaptar network_mode do Hermes apenas após contraprova de dependências do host.

NEXT_CURSOR: preparar configuração privada pelo responsável (sem defaults), validar source/build path `docker/`, persistência e backup, portas/roteamento/health em bancada, depois ativação controlada; validar identidade e planejar eventual transferência do banco hospedado pelo humano; ligar o transporte Commander e o Hermes ao contrato comprovado. Nome visível do MCP oficial deve refletir sua função, sem duplicação ou renomeio destrutivo. Preservar produção atual até a contraprova. FIXED_POINT=PENDENTE.
<!-- /CD-INFRA-SUPABASE-20261212 -->
