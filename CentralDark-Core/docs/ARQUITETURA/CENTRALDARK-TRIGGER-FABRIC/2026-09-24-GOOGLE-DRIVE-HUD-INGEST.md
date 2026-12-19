# Google Drive HUD Ingest — API direta sem segundo cérebro

> Data: 2026-09-24  
> Escopo: Google Drive OAuth/API + HUD de contas + VPS ingest + PR-mãe/PR-filhos  
> Regra: `ONE_SYSTEM_ONLY=true`, `REUSE_BEFORE_CREATE=true`, `CURRENT > HISTORY`, `UNKNOWN != PASS`, `REALITY_IS_JUDGE=true`

<!-- CENTRALDARK_DRIVE_DIRECTIONAL_SYNC_20261219 -->
## Sincronizacao direcional — duas rotas independentes (19/12/2026)

**Decisão vigente do CHEFE:** compartilhar os documentos e recibos da CentralDark pela sincronização nativa já instalada na Casa, sem exigir chave da API Gemini para transportar ou consultar arquivos. Conservar as duas rotas; a indisponibilidade de uma não elimina a outra. O contrato canônico permanece na MAIN, a construção no PR/checkpoint do owner e o estado real é medido. Nenhum segundo cérebro, sincronizador, scheduler, cofre ou gateway é introduzido.

```text
ROTA_DOCUMENTAL_NATIVA:
  GitHub MAIN / PR identificado -> reconciliação autorizada na Casa
  -> F:\CentralDark / notas e arquivos expressamente autorizados
  -> Google Drive para computador -> nuvem (espelho)
  -> consulta pelo Gemini no iPhone ou outro consumidor autorizado

RETORNO_DOCUMENTAL:
  Drive / material de entrada autorizado -> cópia local pertinente
  -> classificar como candidato -> reconciliar owner, origem, revisão e hash
  -> PR / checkpoint existente -> validação e publicação autorizada
  (nunca Drive -> MAIN automaticamente)

ROTA_API_INDEPENDENTE:
  OAuth Google / oauth-broker -> Drive API e ingest quando aplicável
  MCP gemini.js -> API Gemini quando necessária e credencial disponível

GEMINI_API_KEY_REQUIRED_FOR_DESKTOP_FILE_SYNC=false
GEMINI_API_KEY_REQUIRED_FOR_GEMINI_API_CALL=true
DRIVE_SYNC != GEMINI_CONSUMPTION != GIT_PUBLICATION != RUNTIME_EXECUTION
```

A seta de retorno representa a direção admitida sob reconciliação, não prova que todos os arquivos ou a conta já operem em ambos os sentidos. O cliente Drive pode usar sua autenticação Google própria; dispensar uma API key do modelo não dispensa login, permissões, internet ou a autorização de uso de fontes no consumidor. O Gemini não ganha acesso automático à Casa, ao shell, a comandos, ao MCP ou a material que a conta não permita consultar. As rotas API abaixo continuam válidas para automação explícita de leitura/ingestão e inferência. Não são pré-requisito para o caminho documental nativo.

### Prova medida na Casa

- 19/12/2026, host SEGREDO, GoogleDriveFS.exe versão 135.0.1.0 em execução, unidade observada `G:\Meu Drive`, diretório físico `F:\CentralDark` existente.
- Logs filtrados de `Google/DriveFS/Logs/drive_fs_13.txt`: varreduras MIRROR para o diretório em 18/12 às 07:07Z, 13:07Z, 19:07Z e 19/12 às 01:07Z, com conclusão; último scan localizado 19/12 01:07:29.814Z. Scan não é recibo de novo upload.
- Comparação local/nuvem: `CentralDark-Core/docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/RASTRO.md` em F: e `Meu computador/docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/RASTRO.md` no Drive: 23.216 bytes, mtime 2026-11-28T13:10:52.113Z e MD5 `dc855c64f1925ba05dc9b1c788a2dfed` iguais. SHA-256 local `01ff3aab232d93b1d1be45079d9e702aeb482c4f4ed295a70059bcf120d820c8`. Isso prova a identidade de um arquivo espelhado, não que o checkout esteja na MAIN vigente.
- `gemini_status` retornou `ok=false, motivo="sem GEMINI_API_KEY"`. O owner [gemini.js](../../../apps/modulos/mcp/src/tools/gemini/gemini.js) procura a variável no processo e no .env do MCP. É uma falha de disponibilidade daquela chamada de API, não falha do Drive. Não foi verificada a ausência global da credencial na VPS; nenhum valor de segredo foi lido.
- A conta e os links privados dos espelhos permanecem no índice Drive/recibo autorizado, não no código público. Referência de proveniência: [recibo de fontes](../../RECEIPTS/CENTRALDARK_FONTES_GITHUB_DRIVE_RECONCILIATION.md). Fonte anterior medida `f289e351096b42a0e4eda29ef165e14ff90ea8de`; baseline de publicação desta atualização `c1744a931de1898fe978f42fbddd3e8446d1c738`.

### Operação e guardas

1. Reusar o cliente Drive já instalado e o escopo de pastas previamente autorizado. Medir a conta/pasta real por caminho, ID, revisão e hash; não deduzir vínculo pelo nome da pasta ou misturar contas.
2. Cada delta material de nota, descoberta, falha, correção, teste e contraprova atualiza o RASTRO/checkpoint vigente e a projeção documental pertinente. Sem novidade, conservar o último PASS sem duplicar recibos. Verificar a nova revisão no destino e, quando necessário, o ACK de consumo no Gemini. Não confundir escrita manual no Google Docs com sincronização do arquivo pela Casa.
3. MAIN -> Casa é reconciliação Git autorizada, nunca sobrescrita cega de checkout dirty. Casa -> Drive é projeção de arquivos sanitizados, não promoção. Drive -> Casa é recepção de material candidato, não alteração automática de autoridade. Preservar os históricos, resolver conflitos por owner e hash, nunca last-write-wins.
4. Excluir do escopo de sincronização documental segredos, valores de credenciais, .env, chaves privadas, sessões, .git, caches, bancos privados, logs brutos e outros materiais não autorizados. A observação de uma raiz local não autoriza sincronizar toda a árvore; verificar inclusões/exclusões reais antes de ampliar escopo. Não copiar segredos para provar a rota.
5. Se o Drive estiver offline, preservar o arquivo/checkpoint local e retomar pelo mecanismo existente quando disponível. Se a API Gemini estiver indisponível, usar a rota documental autorizada quando suficiente; sem retry, reinstalação, mudança de chave ou novo daemon por ritual. Se o Gemini não puder ler o arquivo, registrar somente essa perna como pendente e usar as rotas de consulta permitidas.
6. Não substituir os mecanismos existentes de Git, skill-sync, RASTRO, OAuth ou ingest. O caminho VPS de ingest descrito historicamente neste documento continua uma capacidade independente. Não religar, remover ou aposentar rclone, serviços ou rotinas antigas sem medir owner, uso e autorização.
7. Publicação e leitura dos documentos não provam carregamento de skill, execução, consentimento, retorno bidirecional ou sincronia contínua. Aferir cada camada separadamente.

```text
DRIVE_DESKTOP_PROCESS=PASS
DRIVE_MIRROR_LOG=PASS_HISTORICAL_OBSERVED
LOCAL_CLOUD_FILE_IDENTITY=PASS_ONE_FILE
FRESH_DELTA_UPLOAD=PENDING
RETURN_DIRECTION_EFFECT=PENDING
GEMINI_IPHONE_CONSUMPTION=PENDING
GEMINI_API_MCP=UNAVAILABLE_KEY_NOT_FOUND
ENTIRE_TREE_SYNC=UNKNOWN
```

**NEXT_CURSOR:** conferir a propagação de uma próxima nota/delta autorizado no mesmo destino, medir readback por hash/revisão e obter ACK de leitura do Gemini. Preservar a integração Gemini API para uso posterior. A documentação de 24/09 abaixo é histórica e descreve a rota OAuth/API de ingestão; não torna essa rota obrigatória para sincronização documental.
<!-- /CENTRALDARK_DRIVE_DIRECTIONAL_SYNC_20261219 -->

## Veredito

Google Drive já pertence ao owner canônico de contas:

```text
apps/modulos/oauth-broker/server.mjs
```

Não criar segundo auth, segundo cofre, segundo Hub ou segundo cérebro para Drive. O HUD deve expor a conexão do Drive usando o `oauth-broker` existente e tratar qualquer arquivo novo do Drive como **candidato de ingestão**, nunca como verdade automática.

## Caminho canônico

```text
CHEFE
→ HUB / Contas
→ oauth-broker /oauth/gdrive/start
→ Google OAuth consent
→ oauth_connections cifrado AES-256-GCM
→ VPS ingest observa Drive
→ classifica conteúdo
→ cria micro-delta
→ PR filho
→ ancora no PR-mãe / ledger
→ gates + contraprova
→ só o que passa sobrevive
```

## Owner já medido no source

`apps/modulos/oauth-broker/server.mjs` já declara:

```text
GOOGLE_OAUTH_CLIENT_ID
GOOGLE_OAUTH_CLIENT_SECRET
/oauth/gdrive/start
/oauth/gdrive/callback
provider_id = gdrive
scope = drive.file + drive.readonly + openid + email + profile
```

O HUD de inventário agora registra `GDRIVE` como superfície de conta, subordinada ao mesmo owner de Gmail/Google.

## O que pode entrar no Drive

Arquivos no Drive podem ser:

- hipótese;
- material bruto;
- anexos;
- screenshots;
- PDFs;
- documentos de projeto;
- prompts;
- relatórios;
- receipts externos.

Nada disso entra automaticamente como verdade. O Drive é fonte de material, não juiz.

## Gates obrigatórios

```text
DRIVE_FILE_SEEN != DRIVE_FILE_PROVED
DRIVE_SYNC != COMMIT
COMMIT != PR
PR != MAIN
MAIN != DEPLOY
MERGE != RUNTIME
```

Para qualquer item do Drive sobreviver:

1. o arquivo precisa de id/mtime/hash ou fingerprint estável;
2. o ingest precisa registrar `source_ref`;
3. a VPS precisa materializar uma cópia/snapshot auditável;
4. o conteúdo precisa ser classificado: `HYPOTHESIS`, `EVIDENCE`, `PROMPT`, `ASSET`, `SECRET_RISK`, `UNKNOWN`;
5. `SECRET_RISK` fica bloqueado/quarentenado;
6. delta útil vira branch/PR filho;
7. PR filho aponta para o PR-mãe como ledger/rendezvous;
8. gates e contraprova decidem promoção;
9. o que não passa fica no ledger como material, não vira baseline.

## HUD de contas

O HUD deve mostrar pelo menos:

```text
provider_id = gdrive
account_label
status
last_test_status
last_test_at
scopes_granted
expires_at
connected_email/account_label
```

O HUD não deve mostrar access token, refresh token, client secret, session file ou payload sensível.

## Bot / SOL

O bot/SOL pode anunciar:

```text
Google Drive conectado ao oauth-broker.
Arquivos novos entram como candidatos.
VPS ingest + PR filho + gates decidem sobrevivência.
```

O bot não deve dizer que sincronizou ou promoveu conteúdo sem receipt.

## Próximo delta técnico

```text
1. Medir runtime oauth-broker :8098.
2. Expor link HUD: /oauth/gdrive/start?user_id=CHEFE&redirect_to=HUB.
3. Criar adapter read-only de Drive ingest na VPS usando conexão gdrive existente.
4. Gerar receipt por arquivo: file_id, name, mimeType, modifiedTime, md5Checksum/sha256 quando disponível.
5. Criar branch/PR filho para deltas úteis.
6. Ancorar no PR-mãe.
7. Bloquear qualquer SECRET_RISK.
```

## Estado desta cristalização

```text
SOURCE_OAUTH_BROKER_GDRIVE = PASS
HUD_ACCOUNT_SURFACE_GDRIVE = ADDED_SOURCE
RUNTIME_OAUTH_BROKER = UNKNOWN neste turno porque sensor VPS caiu
DRIVE_ACCOUNT_CONNECTED = UNKNOWN até OAuth consent real
DRIVE_INGEST_RUNTIME = NOT_IMPLEMENTED
```

## NEXT_CURSOR

```text
VPS_SENSOR_BACK → medir :8098 /api/providers + /health
→ validar GOOGLE_OAUTH_CLIENT_ID/SECRET fora do Git
→ abrir HUD link de conexão
→ conectar conta Google Drive
→ implementar ingest read-only
→ PR filho → PR-mãe → gates
```
