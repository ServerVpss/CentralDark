# OmniRoute na Contabo — EasyPanel Compose

#OBSERVACOES#: owner=CentralDark-Core/infra/easypanel/omniroute; data UTC=2026-12-23;
escopo=instalação do roteador, administração e HTTPS; efeito=novo serviço isolado;
teste=health, autenticação, troca de senha, persistência e comparação do baseline;
recibo=receipt.json. A integração e a inferência dos provedores têm aceite separado.

## Resultado e fonte

Serviço `centraldark/omniroute`, projeto Compose `centraldark_omniroute`.
Endereço público: **https://omni.centralldark.com**.

Fonte oficial: [cheaper-inference/OmniRoute v3.8.55](https://github.com/cheaper-inference/OmniRoute/tree/07315b10ac3293c54187b125a8041b097937bd19),
commit `07315b10ac3293c54187b125a8041b097937bd19`.
A versão 3.8.55 também foi lida no package.json da imagem em execução.
A receita adapta o [Compose self-host oficial](https://github.com/cheaper-inference/OmniRoute/blob/07315b10ac3293c54187b125a8041b097937bd19/docker-compose.selfhost.yml)
ao EasyPanel 2.42.0 existente. O painel conserva a propriedade dos arquivos gerados.

| Peça | Configuração aplicada | Função |
| --- | --- | --- |
| Aplicação | OmniRoute 3.8.55, derivação local verificada do digest fixo (ver leitura MCP), usuário node | Painel e API na porta privada 20128 |
| Redis | Redis 8.6.5-alpine, digest fixo | Serviço auxiliar, apenas na rede backend interna |
| Dados | `/etc/easypanel/projects/centraldark/omniroute/data:/app/data` | SQLite persistente; diretório 1000:1000, modo 0700 |
| Ambiente privado | `/etc/easypanel/centraldark-private/omniroute/runtime.env`, modo 0600 | Segredos exclusivos deste serviço |
| Manutenção | `maintenance:/app/centraldark-ops:ro` | Reset oficial ausente da imagem publicada |
| Rede de integração | `easypanel`, alias `centraldark-omniroute` | Alcance privado a partir do Hermes |
| Limites | Aplicação: 3 GiB e 2 CPUs; Redis: 512 MiB e 0,5 CPU | Limites máximos, não reserva de memória |
| Logs | json-file, 10 MiB por arquivo, 3 arquivos | Limitar crescimento dos logs Docker |

`compose.yaml` é a fonte específica deste ambiente, sem valores secretos.
Redis e a base OmniRoute são fixados por digest; a derivação OmniRoute local usa tag verificada e pull_policy: never. Nenhuma porta é publicada pelo Compose versionado.
O EasyPanel também gerou uma rede default do próprio projeto para a aplicação;
o Redis permanece somente na backend. O Redis possui volume próprio. O aplicativo usa `cap_drop: ALL` e
`no-new-privileges`. O healthcheck oficial tem tolerância inicial de 180 segundos
nesta adaptação; o arquivo upstream usa 20 segundos.

## Caminho do HTTPS

Cloudflare HTTPS → túnel existente `centraldark-contabo-mcp` →
`http://127.0.0.1:80` → Traefik → alias nativo
`centraldark_omniroute_omniroute:20128`.

O ingresso novo cobre somente `omni.centralldark.com`, usa
`originRequest.httpHostHeader` com esse mesmo nome e fica antes do catch-all.
O registro CNAME exato aponta para o túnel existente. As nove regras anteriores
foram preservadas. A publicação não exigiu alterar firewall, wildcard DNS,
Origin Rules, porta pública ou modo SSL da zona.

O domínio do EasyPanel usa HTTP no trecho local, com porta 20128,
`composeService: omniroute`, `path: /` e `wildcard: false`.
O acesso externo continua HTTPS. `AUTH_COOKIE_SECURE=true` foi conferido no
cookie de login público.

**Depois de criar o domínio pelo EasyPanel, aplicar o deploy do mesmo serviço.**
Essa etapa faz o painel gerar e aplicar o alias usado pelo Traefik. No primeiro
ciclo, criar somente o domínio gerou o destino no proxy, mas não adicionou o
alias ao contêiner já existente. O deploy nativo resolveu a resposta 502.
Não editar `docker-compose.override.yml` ou `main.yaml` manualmente.

## Preparação e reaplicação

1. Reutilizar o serviço existente; conferir `easypanel compose inspect centraldark/omniroute`.
   Uma criação parcialmente concluída pode já ter registrado o serviço.
2. Manter `code/` existente antes da primeira implantação quando a pasta do
   serviço tiver sido preparada para volumes. Sem essa pasta, a criação inicial
   encontrou ENOENT ao gerar o override.
3. Manter o ambiente privado fora do Git. Usar segredos aleatórios exclusivos
   para `JWT_SECRET`, `API_KEY_SECRET`, `OMNIROUTE_WS_BRIDGE_SECRET` e
   `INITIAL_PASSWORD`. Configurações efetivas:
   `REQUIRE_API_KEY=true`, `AUTH_COOKIE_SECURE=true`, `DATA_DIR=/app/data`,
   `REDIS_URL=redis://redis:6379`, `OMNIROUTE_MEMORY_MB=2048`,
   `NEXT_PUBLIC_BASE_URL=https://omni.centralldark.com`,
   `OMNIROUTE_PUBLIC_BASE_URL=https://omni.centralldark.com`.
4. Preparar o conjunto oficial de manutenção usando o manifesto versionado:

   ```bash
   python3 prepare-maintenance.py /etc/easypanel/projects/centraldark/omniroute
   ```

   O script resolve o próprio diretório, usa commit imutável, confere SHA-256,
   inclui a licença e preserva arquivos existentes que divergirem.
   `--check` apenas verifica o conjunto, sem downloads ou escrita.
5. Antes de atualizar a fonte inline, verificar/reconstruir a imagem local pela receita de leitura MCP abaixo. Só então atualizar pela CLI autenticada existente. O JSON deve conter
   `projectName`, `serviceName` e `content` com o texto de `compose.yaml`.
   Enviar JSON por stdin, mantendo os valores secretos no env_file:

   ```text
   easypanel compose update-source-inline centraldark/omniroute --input - --yes --format json
   easypanel compose deploy centraldark/omniroute --yes --format json --timeout 60s
   ```

   Usar o painel/CLI nativo como proprietário da implantação. Não criar outra
   stack com um nome diferente. O override é gerado durante o deploy.
6. Instalar `reset-admin-password.sh` na raiz do serviço, com modo 0700.
   Os caminhos `code/` e o nome do projeto são resolvidos a partir do script.
7. Conferir o Compose efetivo e as redes reais: aplicação nas redes backend e
   easypanel; Redis somente na backend; nenhuma publicação de porta no host.

## Definir ou trocar a senha administrativa

No terminal da **Contabo**:

```bash
sudo bash /etc/easypanel/projects/centraldark/omniroute/reset-admin-password.sh
```

Digitar a nova senha duas vezes, com pelo menos 12 caracteres. A entrada fica
oculta. O comando resolve exatamente um contêiner do serviço, envia a senha
por stdin ao script oficial e reinicia somente OmniRoute.

O login utiliza a senha administrativa; não foi criado um usuário de e-mail.
A senha não aparece nos argumentos do processo, histórico do shell ou recibos.
O aviso visual CHANGEME pertence à tela padrão do projeto; a implantação usa
senha aleatória própria e a troca real foi validada.

A imagem 3.8.55 não incluiu `bin/reset-password.mjs`. Foram preservados,
sem alterações, oito arquivos do mesmo commit upstream mais a licença.
O manifesto `upstream-reset-manifest.json` registra blobs e SHA-256.
A montagem somente leitura mantém a árvore de imports e usa `bcryptjs`
e `better-sqlite3` já presentes na imagem. Nenhum SQL próprio foi criado.

`INITIAL_PASSWORD` só inicializa a senha quando ainda não há senha persistida.
Depois da configuração, a senha ativa está no banco. Alterar a variável de
ambiente não substitui o comando de reset.

## Provas de aceite e limites

- `GET /healthz`: 200, corpo `ok`, no caminho privado e no HTTPS público.
- `GET /api/settings`, `/api/providers` e `/v1/models` sem autenticação: 401.
- `/api/settings/require-login`: requireLogin, hasPassword, setupComplete e
  nodeCompatible verdadeiros; sem indicador de fallback settingsUnavailable.
- Login público: 200, cookie Secure/HttpOnly/SameSite=Lax e sessão autenticada.
- Reset real pelo wrapper interativo: saída 0, senha oculta, senha nova aceita,
  senha anterior recusada, dados mantidos após reinício.
- Tela pública de login carregada em navegador independente.
- Comparação de baseline e recursos: consultar `receipt.json` e `verification.json`.
  Os hashes de configuração dos 54 contêineres anteriores foram preservados;
  43 não reiniciaram e 11 mantiveram ciclos de reinício já presentes no baseline.
- Conexões de provedores: zero na entrega. Não foi feita inferência paga.

O alias privado permite usar `http://centraldark-omniroute:20128/v1` quando
forem configurados uma chave do roteador e provedores válidos. Isso não altera,
por si só, o seletor de modelos ou o provedor atual do Hermes.

O OpenCode instalado foi observado como **2.5.1**, sem listener em 4096.
O [executor upstream desta versão](https://github.com/cheaper-inference/OmniRoute/blob/07315b10ac3293c54187b125a8041b097937bd19/open-sse/executors/opencodeServer.ts)
aceita API OpenCode v1 e rejeita v2 explicitamente com 501.
A sessão existente não foi copiada nem tratada como uma API key.
Conectar provedores pelo login nativo do OmniRoute é uma etapa pendente,
separada da instalação e da administração.

## Verificador HTTP e proteção da Cloudflare

Na contraprova final, o identificador genérico do Python urllib recebeu
HTTP 403 com código Cloudflare 1010. O cliente identificado como
`CentralDark-OmniRoute-functional-check/1.0` recebeu health 200, login 200
 e API sem chave 401. O navegador também carregou a tela de login.
Nenhuma proteção da Cloudflare foi desabilitada ou alterada para esse teste.

Identificar a aplicação no User-Agent segue a
[orientação oficial da Cloudflare](https://developers.cloudflare.com/waf/tools/browser-integrity-check/).
Não interpretar a rejeição de um identificador genérico como falha do contêiner.
Usar o identificador próprio do monitor nas verificações públicas; no Hermes,
o endereço privado já foi comprovado sem depender do caminho da Cloudflare.

## Continuidade e reversão

Owner único: esta pasta sob `infra/easypanel`.
Evidências operacionais sem publicação de segredos ficam em
`/etc/easypanel/centraldark-private/omniroute/`.
A cópia SQLite anterior ao teste de reset permanece privada; não foi
configurado um agendamento novo de backup nesta implantação.

Para reverter a publicação, atuar somente no registro DNS exato e no ingresso
desse hostname, comparando o estado vigente antes de escrever. Preservar as
demais regras do túnel. Parar o serviço novo pelo EasyPanel mantém os dados
para análise; não remover volumes, projetos ou serviços preexistentes.

Atualizações futuras devem manter os digests, o conjunto oficial de manutenção,
o teste de login/reset e a prova de persistência coerentes na mesma versão.

## Leitura MCP health — annotation do produtor 3.8.55 (prova em produção, 27/28-12-2026)

O owner do produtor continua sendo OmniRoute, commit/tag upstream
07315b10ac3293c54187b125a8041b097937bd19. A implementação health efetua
somente três GET internos (monitoring/health, resilience, rate-limits) e registra auditoria.
Fontes imutáveis: [registro do tool](https://github.com/cheaper-inference/OmniRoute/blob/07315b10ac3293c54187b125a8041b097937bd19/open-sse/mcp-server/server.ts) e [handler](https://github.com/cheaper-inference/OmniRoute/blob/07315b10ac3293c54187b125a8041b097937bd19/open-sse/mcp-server/tools/opsTools.ts). A versão 3.8.55 não anunciava
readOnlyHint; o delta comprovado adiciona exclusivamente readOnlyHint=true
e destructiveHint=false ao registro health. Não alterar scopes, handlers,
autenticação, outras 109 ferramentas ou dados.

Imagem base: cf580ab2d06161e1b5ab56fc16474344a6fb6c3dac336c7483052ca95fcaded6.
Chunk base: 5651be9788e44311ae1b35bca178a024b94383b8303ad7b41d73db367f697bbc.
Chunk candidato: d6fa1ea91265d4aa1a5aae0bdaf2f858ff0704f485ad15152dbc75c852a95a27.
Dentro desta pasta, executar `python3 prepare-mcp-health-read.py --build` após obter o digest base pelo fluxo autorizado. A receita cria exatamente a tag `centraldark/omniroute:3.8.55-health-read-cd-20261227-01` usada no Compose; sem a tag verificada, o deploy deve parar, nunca buscar essa tag em registro externo. Para verificação sem build, executar `python3 prepare-mcp-health-read.py`. A receita não puxa rede, não toca serviço, extrai de
container parado e remove o próprio container; falha fechada no SHA.
A imagem local verificada pode receber novo ID ao reconstruir (timestamp);
valide base, camada única e configuração, não presuma que o ID se repete.
A receita exige o prefixo completo de camadas da base, exatamente uma camada
adicional, configuração de imagem idêntica e o chunk verificado. A camada
comprovada original tem digest sha256:443f3e1a8db8c7835d4caed1033018935d58f125ffa7f4c2bc8543f41d49d969.
Se o digest da camada mudar na reconstrução, a receita inspeciona o arquivo
da camada por fluxo local, sem salvar o archive, recusando arquivos extras,
metadados divergentes ou conteúdo incorreto; nenhuma configuração é impressa.
Se o formato da exportação Docker não permitir essa prova, parar sem deploy.

Promoção é operação separada: preserve o Compose vigente do EasyPanel
centraldark/omniroute, altere apenas a referência de imagem aprovada,
sem pull externo, recrie somente omniroute --no-deps, preserve Redis,
volumes, segredos, portas e override. Rollback: a imagem base pinada
cf580ab2... e os bytes de configuração anteriores, mesma recriação focal.
Após promover, conferir /healthz e probe MCP autorizado com 110 ferramentas,
annotation health e chamada de leitura real. A prova independente do produtor retornou 110 ferramentas, annotation health
e chamada nativa autenticada real. A promoção focal ocorreu somente no
OmniRoute; Redis não reiniciou. A contraprova do MC-ADMIN pertence ao owner da ponte, não a este recibo.

O Compose versionado muda somente a imagem OmniRoute e pull_policy. O Compose
gerado e vigente do EasyPanel pode ter diferenças locais (porta, override e
ambiente); em serviço existente, reconciliar apenas essas duas chaves e preservar
o restante. Em perda da VPS, restaurar antes os dados, configuração privada e
credenciais pelo método autorizado; esta receita não inventa nem restaura segredos.
Não substituir o arquivo vivo por defaults históricos.


### Revalidar a ponte nativa após restaurar

No Gateway Hermes, reutilizar o perfil **default** e a conexão autenticada
**OMNIROUTE-MCP** existente (não copiar credenciais, não criar outro conector).
Confirmar no catálogo proprietário e nome exato
`mcp__OMNIROUTE_MCP__omniroute_get_health`, schema de objeto sem propriedades
e annotations readOnlyHint=true/destructiveHint=false. A annotation sozinha não
autoriza execução. Após revisão independente, manter somente esta entrada
no mapa existente `approvals.tools` do config.yaml do perfil default:

```yaml
approvals:
  tools:
    mcp__OMNIROUTE_MCP__omniroute_get_health: allow
```

Conciliar a chave sem substituir regras existentes, sem wildcard e sem
aumentar confiança; a regra nativa mais restritiva deny/ask prevalece. Revalidar
a política ativa e chamar pelo endpoint existente `POST /v1/mcp/tools/read`
com o nome exato e `arguments: {}`, usando a autenticação já configurada.
A projeção retorna somente versão, uptime numérico/nulo, memória heap e
contagens/estatísticas de cache opcionais; não retransmite identificadores,
segredos ou campos arbitrários. Mudança de nome, argumentos, proprietário,
schema, metadados, política ou transporte deve recusar antes do envio.
Os pilotos de leitura EasyPanel permanecem; nenhuma mutação, operação
destrutiva ou outra projeção fica autorizada por este incremento.
