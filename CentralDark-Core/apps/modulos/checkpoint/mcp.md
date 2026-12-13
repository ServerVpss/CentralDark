# Checkpoint único — MCP CentralDark

> Owner: mcp. Arquivo único de continuidade deste módulo, não nova governança, segundo ledger ou substituto do RASTRO/HUD canônico. A criação do checkpoint é documental: não redefine missões técnicas em andamento.

## Contrato permanente de continuidade (decisão do CHEFE)

**!COMPACTAR / !CHECKPOINT / !CHECKPOINTS:** consumir [RULES — COMPACTAR](../../../RULES.md#compactar). Este é o checkpoint único do módulo: preservar intenção, critérios, estados do roadmap/checklist, último PASS, provas, recibos, pendências e NEXT_CURSOR na síntese; detalhes materiais permanecem recuperáveis no mesmo RASTRO/owner. Não substituir histórico, alterar missão ativa, criar arquivo concorrente ou declarar conclusão por compactação. Novo chat recupera o mesmo arquivo pelo BOOT e revalida somente estado material alterado. <!-- CENTRALDARK_COMPACTAR_CONTINUIDADE_20261210 -->


1. Usar sempre este mesmo arquivo, na pasta checkpoint, ao lado da pasta fonte deste módulo. Não criar CHECKLIST-2, ROADMAP-V2, arquivos por agente/data/fase ou cópias ativas concorrentes.
2. Na entrada, ler BOOT → LEIA → owner → este checkpoint → RASTRO da missão. Recuperar o último estado comprovado, HEAD, provas e NEXT_CURSOR. Se a missão estiver EM_ANDAMENTO ou PENDENTE, retomá-la sem limpar nem reiniciar o checklist.
3. Um escritor por escopo. Atualizar este arquivo após cada delta material: intenção, ação, motivo, arquivos, comando/versão, exit code, evidência, contraprova, SHA/recibo e próximo passo. Manter roadmap e checklist coerentes; UNKNOWN nunca é PASS.
4. Ao alcançar o FIXED_POINT, concluir todos os critérios obrigatórios e marcar ROADMAP=CONCLUIDO e CHECKLIST=CONCLUIDO. Preservar o estado final completo, com receitas reproduzíveis, limitações resolvidas e links de prova. Commitar pelo fluxo Git vigente, conferir a revisão publicada na MAIN e o readback. Não substituir um snapshot final ainda não preservado.
5. Uma nova arquitetura só inicia após a anterior estar concluída e preservada na fonte da verdade. Registrar o commit final anterior, recuperar a última arquitetura funcional e suas receitas. Reutilizar este MESMO caminho: substituir apenas o bloco da missão corrente por novo GOAL, roadmap e checklist do delta. Manter este contrato, links dos owners e referência ao último snapshot concluído. Não acumular roadmaps antigos no arquivo ativo. O histórico Git preserva as versões anteriores; nunca reescrever ou apagar esse histórico.
6. Consolidar aprendizado e arquitetura funcional nos owners existentes (documentação, testes e receitas pertinentes deste módulo). Cada receita deve indicar propósito, pré-requisitos, revisão, caminho relativo, comando, resultado esperado, prova real, contraprova e rollback. Referenciar a receita, não duplicá-la nem inventar PASS. Não apagar código, dados, provas, receitas ou documentação funcional quando reiniciar o checklist.
7. Em handoff, gravar e reler o mesmo checkpoint e o RASTRO/HUD correspondente. A nova sessão lê o arquivo e continua pela primeira pendência causal; não troca de método por mudança de agente. Se MAIN ou gates estiverem bloqueados, preservar o candidato, registrar a fronteira e manter a missão PENDENTE. A publicação de documento não comprova integração do consumidor nem deploy.


8. **Checklist vivo e inventário incremental (decisão do CHEFE, 12/12/2026):** o ROADMAP ordena as fases e suas dependências; o CHECKLIST deste mesmo arquivo contém os itens executáveis e candidatos descobertos; o CHECKPOINT conserva a posição, último PASS, prova e NEXT_CURSOR. Não são três inventários. Antes de agir, ler o item e registrar escritor/ambiente; ao encontrar candidato material, anexá-lo ao item responsável com ID estável, arquivo/linha ou referência verificável, SHA/ambiente, motivo, evidência, dependência, estado e próximo passo. Deduplicar pelo owner e ID; referenciar de outro módulo sem duplicar a tarefa. 🟢 APROVADO = prova aplicável; 🟡 PENDENTE = descoberto, em execução, bloqueado ou sem prova (explicitar subestado); 🔴 FALHOU = falha observada, conservar causa/prova até correção e contraprova; ⚪ FUTURO = não iniciado. Candidato não validado não é falha nem PASS. Registrar descarte motivado com prova, não excluir silenciosamente. Atualizar após cada descoberta/delta/teste e antes de entrega ou handoff, sem depender do encerramento da missão. Respeitar sequência causal; paralelismo apenas entre itens independentes, um escritor por escopo. Informar CHEFE de bloqueios materiais e avanço consolidado, não esperar autorização redundante. A mesma versão lógica do checklist deve existir no caminho do owner em DEV CASA/DEV VPS aplicável e GitHub pelo PR equivalente; registrar ref/SHA e reler ambos, não criar arquivo concorrente nem substituir o RASTRO. Divergência de publicação, sincronização ou prova fica PENDENTE com cursor; preservar WIP e último verde. O PR registra recibos e referencia IDs/revisões do checklist, não mantém uma segunda lista autônoma. Contar critérios-pai e candidatos separadamente; só concluir o pai com todos os critérios aplicáveis comprovados.


Histórico: a partir da raiz Git, `git log --follow -- CentralDark-Core/apps/modulos/checkpoint/mcp.md` e `git show <SHA-final>:CentralDark-Core/apps/modulos/checkpoint/mcp.md`. Não usar reset destrutivo, force push ou apagar commits para iniciar outro ciclo.

## Missão corrente — continuidade do owner existente

```yaml
INTENT_ID: "CENTRALDARK_REMOTE_AGENT_HALO_RADEON (frente MCP; recuperar subintenção no RASTRO)"
GOAL: "Consolidar o MCP existente, paridade de fonte/artefato, transporte autenticado e presença dos dispositivos"
STATUS: PENDENTE
ROADMAP: EM_ANDAMENTO
CHECKLIST: EM_ANDAMENTO
REPO: ServerVpss/CentralDark
MAIN_BASE: 5737e152d71d65c64ec7703c662c084efa6177ea
BOOT_BLOB: 6d374990c2d143f92a41affded3ea51950d37f69
LEIA_BLOB: bf655a95352755ea97b519cec5a463d9397c31af
OWNER_CURRENT: CentralDark-Core/apps/modulos/mcp
OWNER_TREE: fb70bd90a464f3ee29380d912a56b5ef59cde40c
PR_RASTRO: "2236; 2255 (recibo histórico)"
CHECKPOINT_PATH: CentralDark-Core/apps/modulos/checkpoint/mcp.md
LAST_CLOSED_MAIN_SHA: PENDENTE_RECUPERAR_ULTIMO_VERDE
LAST_RELEVANT_COMMIT: c056877dd743df7e27c4a322badcd01d6b323e70
CHECKLIST_PROVED: 3/13
FIXED_POINT: PENDENTE
R6_RECEIPT: https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7663372455
R6_OBSERVED_MAIN: 9f3be54e9e0701b150b34dad168c340ed4a79102
R6_OBSERVED_PR_HEAD: 88882e3c891174d765e42b51c8480239afa46de6
NEXT_CURSOR: "M05.1 reconciliar fork/artefato; M07.1/A10.1 diagnosticar pareamento; M08.1 presença e M09.1 despacho autenticado no mesmo filho; preservar fallback até prova."
```

Prioridade inicial: 23 commits de desenvolvimento não merge/não atualização automática de dependências na janela de atividade de 02–09/12/2026, medida no levantamento anterior. Atividade Git não é frequência de uso nem prova de execução. Não reiniciar missões técnicas já existentes nem descartar seus verdes; reconciliar seus recibos ao mesmo arquivo.

### Arquitetura atual e raízes

Fonte `CentralDark-Core/apps/modulos/mcp/`: `src/` (inclui mcp-server.js, device-pairing.js e tools), `dist/` (artefato versionado, entrypoint dist/index.js), `tests/`, `scripts/`, `docs/`, `CentralDark-DesktopCommanderMCP/`. O package.json fixa o pacote @centraldark/mcp 0.3.0 e o comando start. Os documentos antigos descrevem dist como única fonte e PM2 como instalação histórica; não usar isso como prova do runtime atual. A arquitetura operacional exige OAuth, autorização por rota, isolamento do proprietário do dispositivo e um executor por sessão. Medir Casa/VPS, imagem, catálogo e transporte sem copiar credenciais; preservar a rota de produção até a promoção autorizada.

A localização física deve ser resolvida no ambiente autorizado. Na Casa, manter este arquivo na pasta checkpoint irmã do módulo, sincronizado com a revisão canônica. Não criar outra cópia ativa por máquina/agente. Dados persistentes e credenciais ficam fora do Git.

### Roadmap

| Fase | Entrega | Estado |
| --- | --- | --- |
| 01 | Identificar fonte, artefato, contratos e últimos recibos | APROVADO_DOCUMENTAL |
| 02 | Recuperar o RASTRO/HEAD ativo e reconciliar mudanças src/dist (M04–M05) | 🟡 EM_ANDAMENTO |
| 03 | Corrigir compatibilidade do motor, presença e pareamento no owner (M06–M08) | 🟡 EM_ANDAMENTO; teste local verde |
| 04 | Provar catálogo, OAuth, autorização, tools/list e chamadas autorizadas (M09–M10) | 🟡 PENDENTE |
| 05 | Validar DEV, contraprova, publicação e readback do runtime (M11–M13) | 🟡 EM_ANDAMENTO |

### Checklist cumulativo (3/13 comprovados)

#### Fonte e continuidade
- [x] 🟢 **M01** — Identificar owner mcp e árvore na MAIN fixada.
- [x] 🟢 **M02** — Ler README, arquitetura e package.json; distinguir fonte de runtime.
- [x] 🟢 **M03** — Recuperar referência dos deltas históricos #2236 e #2255.
- [ ] 🟡 **M04** — Revalidar HEAD, escritor e cursor de cada frente no RASTRO correspondente.
  - M04.1 🟢 **HEAD/recibo R6 recuperados:** MAIN 9f3be54e9e07, PR #2236 HEAD 88882e3c8911; [R6 PASS e PONGs](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7663372455). Sincronização do checklist comprovada em M12.1; publicação do delta de código continua PENDENTE.

#### Contrato técnico
- [ ] 🟡 **M05** — Reconciliar pares src/dist e entradas reais do servidor.
  - M05.1 🟡 **Candidato — revisão divergente:** fork [ServerVpss/CentralDarkDesktopCommanderMCP](https://github.com/ServerVpss/CentralDarkDesktopCommanderMCP/tree/5d849e9b6d0f1198455e8a60544508ce31c90f57) HEAD 5d849e9b6d0f; DEV CASA checkout em `CentralDark-Core/apps/modulos/mcp/CentralDark-DesktopCommanderMCP/` HEAD 238f0e96a656. Comparar deltas e paridade src/dist/versão efetiva sem resetar a Casa; divergência não é regressão comprovada.
  - M05.2 🟢 **Paridade dirigida src/dist — correção local comprovada:** [CI run 49049684094/job 150875475502](https://github.com/ServerVpss/CentralDark/actions/runs/49049684094/job/150875475502) falhou no passo `git diff --exit-code`, após testes e build verdes. No HEAD cc447673f6f6, DEV CASA verificou 251/251 blobs (208 reutilizados, 43 recuperados), `npm ci` e `npm run build` exit 0. Reconstituição de dependências relativas/markers pelo SHA, sem modificar teste. PID 47864 exit 0: fonte 24/24, compilado 3/3 (CENTRALDARK_PAIRING_TEST_TARGET=dist). Três artefatos regenerados coincidem com hashes do CI: desktop-pairing-config.js 19cecd5e437b31eb459462a52ccec077893c267d; index.js 0a3ec83fca4a669159520a2023d17619cc3768c0; oauth.js e9dcb402b7eb4f6fa9e0765cbb88fe1e3b564683. device-pairing.js e oauth-redirect-match.js preservados. [Falha e recibo causal](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7663455286). Gate GitHub do novo HEAD, paridade global, integração MAIN e transporte autenticado permanecem PENDENTES; não extrapolar teste local.
- [ ] 🟡 **M06** — Provar compatibilidade do DesktopCommanderMCP (schemas, Zod e versão consumida).
  - M06.1 🟢 **Motor local comprovado no candidato isolado**, 25/25 ferramentas, um filho, chamada e encerramento reais, 1/1 Rust PASS. Prova e alterações pertencem ao [checklist A17](segredo-agente-remoto.md#checklist-cumulativo-936-comprovados), não duplicar executor. Ainda falta paridade fonte/artefato e pin Zod.
- [ ] 🟡 **M07** — Validar OAuth, isolamento por proprietário, pareamento, consentimento e revogação.
  - M07.1 🟡 **Candidato — identidade persistente:** `src/device-pairing.js:151-180` no HEAD 88882e3; preview `pairing_only` não autoriza heartbeat/refresh/execução. Reutilizar DPAPI do Tauri (A21) e conta/owner/consentimento; validar isolamento, revogação e ausência de escalada. Diagnóstico do worker em A10.1.
- [ ] 🟡 **M08** — Validar heartbeat autenticado com expiração e recuperação.
  - M08.1 🟡 **Candidato — presença:** intervalo histórico de manutenção 60 s versus janela 45 s (recibo #2236/7539601561); medir heartbeat autenticado no runtime autorizado, expiração e recuperação; não assumir 30 s aprovado.
- [ ] 🟡 **M09** — Validar catálogo e chamadas permitidas; preservar guardas de ações destrutivas.
  - M09.1 🟡 **Candidato — despacho existente:** no fork `src/remote-device/device.ts:821-824` (callClientTool) e `remote-channel.ts:1048-1100` (claim). Reusar API CentralDark, mcp_devices/mcp_remote_calls, Realtime e mesmo filho Tauri (A17.3); validar owner, escopo, consentimento, claim único, replay, timeout, resultado isError e revogação. Referências conferidas no PR 88882e3, parecer A04; sem prova E2E ainda.
  - M09.2 🟡 **Candidato — rota legada:** `src/tools/casa/casa-private.js:8` e `src/tools/core/mcp-admin.js:79`. Não retirar Tailscale/fallback antes de contraprovar substituição autenticada pela API existente.
  - M09.3 🔴 **Última falha observada no conector ChatGPT:** catálogo no servidor não equivale a tools expostas ao cliente; mcp_status indisponível na última observação (R5/R6). CURRENT remoto não revalidado. Retomar após presença/dispatch; não usar outro conector como prova.

#### Provas e entrega
- [ ] 🟡 **M10** — Executar suites pertinentes ao HEAD, casos negativos e contraprova.
  - M10.1 🟡 **Contraprova integrada a executar:** casos positivos/negativos/adversariais, usuário/owner diferente, token preview, revogação, claim duplicado, timeout e erro de ferramenta. A03/A04 são revisões estáticas, não E2E.
- [ ] 🟡 **M11** — Provar runtime DEV CASA, imagem/artefato e transporte; distinguir health de autorização.
  - M11.1 🟡 **DEV CASA:** teste nativo do motor aprovado, transporte autenticado ainda não. Produção permanece no último estado comprovado; não promover candidato isolado por compilação.
- [ ] 🟡 **M12** — Promover pelo fluxo vigente, conferir MAIN e runtime alvo.
  - M12.1 🟢 **Sincronização DEV CASA ↔ GitHub comprovada:** PID 24468 exit 0, HEAD 87acbc91d647, blob 0f86524a833348b16abc27d40cfc3ba381947fc6, EXACT_BYTES=True, 2/2 arquivos. Cópia local no caminho canônico; branch CASA main anterior preservada, arquivos ainda não rastreados nessa revisão. Cada novo delta exige novo readback. DEV VPS não executou esta frente; publicação MAIN e runtime continuam PENDENTES.
- [ ] ⚪ **M13** — Testar rollback, consolidar receitas no owner, concluir ROADMAP/CHECKLIST e preservar SHA final.

### Checkpoint técnico recuperável

- [Commit de mutação](https://github.com/ServerVpss/CentralDark/commit/c056877dd743df7e27c4a322badcd01d6b323e70): classificador de desvios e correção de falso verde de deploy; mensagem registra contraprova de transporte por hash, sem deploy.
- [#2255 / recibo histórico](https://github.com/ServerVpss/CentralDark/commit/2dfb0aefb7207cc8b56dd7a3740b59284886043f): mensagem registra build/typecheck, HTTP/OAuth src/dist 26/26, envelopes 40/40, microdeploy 23/23 e Linux 10/10 em DEV. Não extrapolar a prova para a MAIN atual ou produção.
- [Rastro presença #2236](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7539601561): intervalo de manutenção de 60 s e janela de presença 45 s; a proposta 30 s requer prova no runtime autorizado. Preservar SSE; não trocar Supervisor, token ou rota por inferência.
- [Rastro de regressão de Zod](https://github.com/ServerVpss/CentralDark/pull/2236#issuecomment-7472371533): restauração Zod 3 anteriormente provada; mudanças posteriores reintroduziram incompatibilidade. Recuperar último verde e confirmar o pin efetivamente consumido antes de novo build.

Aprovações acima se referem à leitura de fonte/contrato e recuperação de recibos históricos, não a novos testes de runtime. Nenhum build, deploy, mudança de instalação, credencial, processo ou baseline executado por esta inclusão documental. Resolver intenções e gates no RASTRO antes de editar código.

### Receitas verificáveis e fontes (reusar, evoluir no owner)

- [CentralDark-Core/CENTRALDARK_AI_BOOT.yaml](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/CENTRALDARK_AI_BOOT.yaml)
- [CentralDark-Core/LEIA-ME-IA.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/LEIA-ME-IA.md)
- [CentralDark-Core/RULES.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/RULES.md)
- [CentralDark-Core/.agents/skills/centraldark-operational-method/SKILL.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/.agents/skills/centraldark-operational-method/SKILL.md)
- [CentralDark-Core/docs/BRAIN/00-MAPA-SISTEMA/CHECK-LIST-DIARIO.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/docs/BRAIN/00-MAPA-SISTEMA/CHECK-LIST-DIARIO.md)
- [CentralDark-Core/docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/RASTRO.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/RASTRO.md)
- [CentralDark-Core/apps/modulos/mcp/README.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/mcp/README.md)
- [CentralDark-Core/apps/modulos/mcp/docs/ARQUITETURA.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/mcp/docs/ARQUITETURA.md)
- [CentralDark-Core/apps/modulos/mcp/package.json](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/mcp/package.json)
- [CentralDark-Core/apps/modulos/mcp/src/mcp-server.js](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/mcp/src/mcp-server.js)
- [CentralDark-Core/apps/modulos/mcp/src/device-pairing.js](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/mcp/src/device-pairing.js)
- [CentralDark-Core/apps/modulos/mcp/tests/device-pairing.test.mjs](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/mcp/tests/device-pairing.test.mjs)
- [CentralDark-Core/apps/modulos/mcp/tests/centraldark-capabilities.test.mjs](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/mcp/tests/centraldark-capabilities.test.mjs)
- [RASTRO do módulo e missões existentes](https://github.com/ServerVpss/CentralDark/pulls): recuperar PR equivalente pelo owner; preservar o fio vigente e não abrir PR concorrente.

**Receita técnica de referência:** Na raiz mcp do candidato identificado, restaurar dependências com o lockfile existente, executar `npm run typecheck`, `npm run build` e a suite dirigida (por exemplo `node --test tests/device-pairing.test.mjs` e `node --test tests/centraldark-capabilities.test.mjs`). Registrar exit code e paridade src/dist. Confirmar o entrypoint `node dist/index.js` apenas em instância DEV autorizada e isolada; não iniciar segundo servidor sobre portas/sessões ativas. Verificar /health, catálogo e chamadas autenticadas positivas/negativas. Os comandos de package.json foram lidos; não executados nesta rodada documental. Rollback pelo último artefato/commit comprovado, preservando sessão, dados e configuração.

### Régua do FIXED_POINT

Concluir 100% dos critérios obrigatórios do escopo; preservar suite, cenários positivos, negativos e adversariais, regressão, mutação controlada, contraprova independente e rastreabilidade; mínimo de 30 cenários integrados quando a missão material exigir essa régua do CHEFE. Registrar prova de runtime real quando aplicável, publicação e readback no mesmo HEAD, e rollback comprovado quando houver mudança operacional. Sem falso verde, sem afrouxar gates. Ao concluir, ROADMAP e CHECKLIST ficam CONCLUIDOS e o snapshot final é preservado na MAIN antes de substituir somente o bloco da missão no mesmo arquivo.

