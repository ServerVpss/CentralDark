# Checkpoint único — CentralDark Plugin — Grafo Vivo

> Owner: obsidian-plugin-grafo-vivo. Arquivo único de continuidade deste módulo, não nova governança, segundo ledger ou substituto do RASTRO/HUD canônico. A criação do checkpoint é documental: não redefine missões técnicas em andamento.

## Contrato permanente de continuidade (decisão do CHEFE)

**!COMPACTAR / !CHECKPOINT / !CHECKPOINTS:** consumir [RULES — COMPACTAR](../../../RULES.md#compactar). Este é o checkpoint único do módulo: preservar intenção, critérios, estados do roadmap/checklist, último PASS, provas, recibos, pendências e NEXT_CURSOR na síntese; detalhes materiais permanecem recuperáveis no mesmo RASTRO/owner. Não substituir histórico, alterar missão ativa, criar arquivo concorrente ou declarar conclusão por compactação. Novo chat recupera o mesmo arquivo pelo BOOT e revalida somente estado material alterado. <!-- CENTRALDARK_COMPACTAR_CONTINUIDADE_20261210 -->


1. Usar sempre este mesmo arquivo, na pasta checkpoint, ao lado da pasta fonte deste módulo. Não criar CHECKLIST-2, ROADMAP-V2, arquivos por agente/data/fase ou cópias ativas concorrentes.
2. Na entrada, ler BOOT → LEIA → owner → este checkpoint → RASTRO da missão. Recuperar o último estado comprovado, HEAD, provas e NEXT_CURSOR. Se a missão estiver EM_ANDAMENTO ou PENDENTE, retomá-la sem limpar nem reiniciar o checklist.
3. Um escritor por escopo. Atualizar este arquivo após cada delta material: intenção, ação, motivo, arquivos, comando/versão, exit code, evidência, contraprova, SHA/recibo e próximo passo. Manter roadmap e checklist coerentes; UNKNOWN nunca é PASS.
4. Ao alcançar o FIXED_POINT, concluir todos os critérios obrigatórios e marcar ROADMAP=CONCLUIDO e CHECKLIST=CONCLUIDO. Preservar o estado final completo, com receitas reproduzíveis, limitações resolvidas e links de prova. Commitar pelo fluxo Git vigente, conferir a revisão publicada na MAIN e o readback. Não substituir um snapshot final ainda não preservado.
5. Uma nova arquitetura só inicia após a anterior estar concluída e preservada na fonte da verdade. Registrar o commit final anterior, recuperar a última arquitetura funcional e suas receitas. Reutilizar este MESMO caminho: substituir apenas o bloco da missão corrente por novo GOAL, roadmap e checklist do delta. Manter este contrato, links dos owners e referência ao último snapshot concluído. Não acumular roadmaps antigos no arquivo ativo. O histórico Git preserva as versões anteriores; nunca reescrever ou apagar esse histórico.
6. Consolidar aprendizado e arquitetura funcional nos owners existentes (documentação, testes e receitas pertinentes deste módulo). Cada receita deve indicar propósito, pré-requisitos, revisão, caminho relativo, comando, resultado esperado, prova real, contraprova e rollback. Referenciar a receita, não duplicá-la nem inventar PASS. Não apagar código, dados, provas, receitas ou documentação funcional quando reiniciar o checklist.
7. Em handoff, gravar e reler o mesmo checkpoint e o RASTRO/HUD correspondente. A nova sessão lê o arquivo e continua pela primeira pendência causal; não troca de método por mudança de agente. Se MAIN ou gates estiverem bloqueados, preservar o candidato, registrar a fronteira e manter a missão PENDENTE. A publicação de documento não comprova integração do consumidor nem deploy.


Histórico: a partir da raiz Git, `git log --follow -- CentralDark-Core/apps/modulos/checkpoint/obsidian-plugin-grafo-vivo.md` e `git show <SHA-final>:CentralDark-Core/apps/modulos/checkpoint/obsidian-plugin-grafo-vivo.md`. Não usar reset destrutivo, force push ou apagar commits para iniciar outro ciclo.

## Missão corrente — continuidade do owner existente

```yaml
INTENT_ID: "RECUPERAR_DO_RASTRO_DO_PLUGIN"
GOAL: "Preservar o plugin único e reconciliar a Estação Dot, o grafo, o bundle instalado e a fonte"
STATUS: PENDENTE
ROADMAP: EM_ANDAMENTO
CHECKLIST: EM_ANDAMENTO
REPO: ServerVpss/CentralDark
MAIN_BASE: 5737e152d71d65c64ec7703c662c084efa6177ea
BOOT_BLOB: 6d374990c2d143f92a41affded3ea51950d37f69
LEIA_BLOB: bf655a95352755ea97b519cec5a463d9397c31af
OWNER_CURRENT: CentralDark-Core/apps/modulos/obsidian-plugin-grafo-vivo
OWNER_TREE: b70ba3984233e5dda5b30c174b8c22176a3fb313
PR_RASTRO: "2244 (referência histórica; confirmar HEAD/owner ativo antes de editar)"
CHECKPOINT_PATH: CentralDark-Core/apps/modulos/checkpoint/obsidian-plugin-grafo-vivo.md
LAST_CLOSED_MAIN_SHA: PENDENTE_RECUPERAR_ULTIMO_VERDE
LAST_RELEVANT_COMMIT: 7316425b87b4c4276cc01b20f237a16099dc370b
CHECKLIST_PROVED: 3/12
FIXED_POINT: PENDENTE
NEXT_CURSOR: "Identidade local medida; recuperar último recibo, comparar bundle fonte/instalado; coordenar integração Desktop com writer #2275 e origem 525 com graph-panel."
```

Prioridade inicial: 11 commits de desenvolvimento não merge/não atualização automática de dependências na janela de atividade de 02–09/12/2026, medida no levantamento anterior. Atividade Git não é frequência de uso nem prova de execução. Não reiniciar missões técnicas já existentes nem descartar seus verdes; reconciliar seus recibos ao mesmo arquivo.

### Arquitetura atual e raízes

Fonte `CentralDark-Core/apps/modulos/obsidian-plugin-grafo-vivo/`: `src/main.ts`, views 2D/3D, `src/settings.ts`, Hub, semântica, auto-updater, esbuild e manifesto. ID técnico `centraldark-grafo-vivo`; nome visível CentralDark Plugin; manifest.json 0.5.0 e package.json 0.2.0 na MAIN lida (não igualar versões automaticamente). Bundle `main.js`, manifest.json e styles.css são assets de publicação. `VAULT_ROOT`, `PLUGIN_DIR` (manifest.dir), `CORE_ROOT`, raiz Git e `HERMES_HOME` são raízes distintas. Estação Dot em aba/local, leitura do checklist diário canônico sem escrita; index.html privado e data.json não entram em Git/release. README registra divergência dos bundles instalados Hermes Live/HUD e source: preservar capacidade e reconciliar antes de build/deploy.

A localização física deve ser resolvida no ambiente autorizado. Na Casa, manter este arquivo na pasta checkpoint irmã do módulo, sincronizado com a revisão canônica. Não criar outra cópia ativa por máquina/agente. Dados persistentes e credenciais ficam fora do Git.

### Roadmap

| Fase | Entrega | Estado |
| --- | --- | --- |
| 01 | Identificar fonte, ID, versões e contrato da Estação | APROVADO_DOCUMENTAL |
| 02 | Recuperar o último recibo e inventariar vault/plugin ativo | PENDENTE |
| 03 | Reconciliar fonte e bundle instalado sem perda do Hermes Live | PENDENTE |
| 04 | Validar 2D/3D, Estação, leitura do checklist e atualização | PENDENTE |
| 05 | Testar release, checksums, rollback e preservação no Git | FUTURO |

### Checklist cumulativo (3/12 comprovados)

#### Fonte e identidade
- [x] Identificar owner, árvore, ID e manifesto na MAIN.
- [x] Ler README, package.json e receita RELEASE; identificar divergência documentada.
- [x] Recuperar commits da Estação em aba e leitura do checklist.
- [ ] Recuperar o último RASTRO e medir PLUGIN_DIR/VAULT_ROOT atuais.

#### Reconciliar capacidades
- [ ] Comparar source, main.js versionado e bundle efetivamente instalado.
- [ ] Preservar Grafo 2D/3D, Hub, Hermes Live/HUD, semântica e configurações.
- [ ] Provar Estação local/aba, leitura de fonte única do checklist e página de manutenção.
- [ ] Testar resolução portátil das raízes, vault externo e ausência/ambiguidade de origem.

#### Build e entrega
- [ ] Executar build isolado com lockfile e validar manifesto/assets.
- [ ] Testar atualização e rollback em vault de teste sem credenciais.
- [ ] Validar visualmente o plugin e as views no runtime autorizado.
- [ ] Conferir checksums e canal de publicação; atualizar mesmo owner e snapshot final.

### DELTA cumulativo — CD-OLYMPUS-CONSCIENCIA-EXTERNALIZADA-20261215

Mesmo owner e mesma missão. Handoff de integração ao writer do [PR #2275](https://github.com/ServerVpss/CentralDark/pull/2275); [PR #2244](https://github.com/ServerVpss/CentralDark/pull/2244) está fechado e é referência histórica, não reabrir. MAIN 8c42f91632ce0d9eef4bbcdce63f16a08a20afdc. A leitura na Casa confirmou vault F:/CentralDark/CentralDark-Core/docs/BRAIN, PLUGIN_DIR .obsidian/plugins/centraldark-grafo-vivo, manifesto ID centraldark-grafo-vivo, versão 0.5.0, main.js 1964878 bytes, Estação index.html 63017 bytes e nota diária presente. Não leu credenciais. A recuperação completa do último recibo do plugin e a comparação do bundle seguem pendentes; manter 3/12 dos critérios originais, sem contar teste Desktop como teste de release do plugin.

#### Checklist da integração com Desktop (escopo distinto)
- [x] Reutilizar página Obsidian original; candidato com sexta aba Grafo Vivo e cinco anteriores preservadas.
- [x] Prova isolada navegador: Celestial 3D, busca, 2D, navegação Estação/Checklist; exit 0, sem erros JS.
- [x] Recuperar prévia após OOM do Vite com esbuild estático e corrigir dimensão do grid de teste; 4173/4178 HTTP 200 e 4177 encerrada na releitura.
- [ ] Reconciliar candidato com Olympus e executar Desktop Windows real, temas, cofre/Estação e Checklist com leitura completa; gates do mesmo HEAD.
- [ ] Reconciliar bundle instalado e source, preservar Hermes Live/HUD, traduzir reset/labels/ON/OFF, testar atualização e rollback.
- [ ] Corrigir fonte remota 525 pela rota/certificado existentes; provar dados reais com auth, origem e timestamp. Amostra não é telemetria.
- [ ] Orb/voz original Dot por integração autorizada, sem agente/voz paralelos.

Candidato preservado: F:/.tmp/cd-graph-lens-preview-m0yivrdu/desktop-integration-candidate; CockpitBridge.tsx SHA-256 faf16c9309e6d63b5401a050c09db1bf40a29bcdf65ee16989b1189d9f2bbd79; CockpitWorkspaceArea.tsx SHA-256 5bb42db3f5bfffacd0e8d45ccf70f301d4c73928e49e4854e6ebbc24fc2638eb; screenshot SHA-256 842b257c96a694d297f5391c0f262ec22a4969b3c34c606e948723853b8caaea. Contraprova independente do produto final PENDENTE. [Recibo de 29 campos](https://github.com/ServerVpss/CentralDark/pull/2275#issuecomment-7729554967); [HUD](https://github.com/ServerVpss/CentralDark/pull/1977#issuecomment-7729573869). Releitura 15/12 às 06:27 Bahia: 4173/4178 HTTP 200, 4177 listeners 0; hashes candidato, screenshot, bundle, teste e patch documental iguais ao recibo.

NEXT_CURSOR: comparar candidato com HEAD Olympus e integrar no writer existente; recuperar recibo de plugin e confrontar source/bundle, em paralelo com owner graph-panel na origem 525. FIXED_POINT=PENDENTE. Não alterar outro checkpoint nem criar outro sistema.

### Checkpoint técnico recuperável

- [Commit da Estação em aba](https://github.com/ServerVpss/CentralDark/commit/0db62c75eaf5005621032b7f8f5c13b1b323eeee) e [documentação da leitura](https://github.com/ServerVpss/CentralDark/commit/7316425b87b4c4276cc01b20f237a16099dc370b): fonte presente; não comprovam versão instalada.
- README vigente alerta que bundles instalados com Hermes Live divergem da fonte; não sobrescrever plugin ativo. A validação visual precisa comparar a instalação real com candidato isolado.
- A receita de release exige checksums e assets; o workflow histórico sob Core não comprova registro/disparo no GitHub root.

Aprovações acima se referem à leitura de fonte/contrato e recuperação de recibos históricos, não a novos testes de runtime. Nenhum build, deploy, mudança de instalação, credencial, processo ou baseline executado por esta inclusão documental. Resolver intenções e gates no RASTRO antes de editar código.

### Receitas verificáveis e fontes (reusar, evoluir no owner)

- [CentralDark-Core/CENTRALDARK_AI_BOOT.yaml](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/CENTRALDARK_AI_BOOT.yaml)
- [CentralDark-Core/LEIA-ME-IA.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/LEIA-ME-IA.md)
- [CentralDark-Core/RULES.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/RULES.md)
- [CentralDark-Core/.agents/skills/centraldark-operational-method/SKILL.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/.agents/skills/centraldark-operational-method/SKILL.md)
- [CentralDark-Core/docs/BRAIN/00-MAPA-SISTEMA/CHECK-LIST-DIARIO.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/docs/BRAIN/00-MAPA-SISTEMA/CHECK-LIST-DIARIO.md)
- [CentralDark-Core/docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/RASTRO.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/docs/ARQUITETURA/CENTRALDARK-TRIGGER-FABRIC/RASTRO.md)
- [CentralDark-Core/apps/modulos/obsidian-plugin-grafo-vivo/README.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/obsidian-plugin-grafo-vivo/README.md)
- [CentralDark-Core/apps/modulos/obsidian-plugin-grafo-vivo/RELEASE.md](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/obsidian-plugin-grafo-vivo/RELEASE.md)
- [CentralDark-Core/apps/modulos/obsidian-plugin-grafo-vivo/manifest.json](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/obsidian-plugin-grafo-vivo/manifest.json)
- [CentralDark-Core/apps/modulos/obsidian-plugin-grafo-vivo/package.json](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/obsidian-plugin-grafo-vivo/package.json)
- [CentralDark-Core/apps/modulos/obsidian-plugin-grafo-vivo/src/main.ts](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/obsidian-plugin-grafo-vivo/src/main.ts)
- [CentralDark-Core/apps/modulos/obsidian-plugin-grafo-vivo/src/settings.ts](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/obsidian-plugin-grafo-vivo/src/settings.ts)
- [CentralDark-Core/apps/modulos/obsidian-plugin-grafo-vivo/esbuild.config.mjs](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/obsidian-plugin-grafo-vivo/esbuild.config.mjs)
- [CentralDark-Core/apps/modulos/obsidian-plugin-grafo-vivo/gerar-release-assets.mjs](https://github.com/ServerVpss/CentralDark/blob/5737e152d71d65c64ec7703c662c084efa6177ea/CentralDark-Core/apps/modulos/obsidian-plugin-grafo-vivo/gerar-release-assets.mjs)
- [RASTRO do módulo e missões existentes](https://github.com/ServerVpss/CentralDark/pulls): recuperar PR equivalente pelo owner; preservar o fio vigente e não abrir PR concorrente.

**Receita técnica de referência:** Em checkout isolado da pasta do plugin, `npm ci` e `npm run build`; preservar fonte e bundle existente e testar em vault de teste. Para release autorizada, `node gerar-release-assets.mjs`, conferir os três assets, manifesto, changelog, tag e checksums no canal servido; não publicar dados privados. Rollback por backup do PLUGIN_DIR/.backup e readback, primeiro em cópia sem credenciais. Comandos recuperados de README/RELEASE/package.json; não executados nesta rodada documental.

### Régua do FIXED_POINT

Concluir 100% dos critérios obrigatórios do escopo; preservar suite, cenários positivos, negativos e adversariais, regressão, mutação controlada, contraprova independente e rastreabilidade; mínimo de 30 cenários integrados quando a missão material exigir essa régua do CHEFE. Registrar prova de runtime real quando aplicável, publicação e readback no mesmo HEAD, e rollback comprovado quando houver mudança operacional. Sem falso verde, sem afrouxar gates. Ao concluir, ROADMAP e CHECKLIST ficam CONCLUIDOS e o snapshot final é preservado na MAIN antes de substituir somente o bloco da missão no mesmo arquivo.

