# Checkpoint unico — mcp-builder

Este e o checkpoint do owner filho `mcp-builder` dentro da Skill Mae CentralDark. Reusar este arquivo; nao criar CHECKLIST-2, ROADMAP-V2 ou ledger concorrente.

```yaml
MISSION_ID: CD-SKILL-FULLSYNC-MCP-BUILDER-20261213
CHECKPOINT_ID: C01-MCP-BUILDER-CHILD
DELTA_ID: D01-MCP-BUILDER-INTO-SKILL-MAE
FINDING_ID: F01
DATA_ISO: 2026-12-13T00:00:00-03:00
AGENTE: SOL
OWNER: CentralDark-Core/.agents/skills/centraldark-operational-method/Skills/mcp-builder
REPO: ServerVpss/CentralDark
BRANCH: fix/centraldark-fullsync-transversal-20261211
MAIN_SHA: c107faa8c5e86fbbd7dc858e42f25d325d5c7760
HEAD_SHA: PENDENTE_ATE_PUBLICACAO_DO_DELTA
BLOB_SHA: PENDENTE_ATE_PUBLICACAO_DO_DELTA
ARQUIVO: Skills/mcp-builder/{SKILL.md,agents/openai.yaml,assets/icon.svg,checkpoint/README.md}
LINHA: NAO_APLICAVEL: pacote novo no owner; linhas resolvidas pelo commit publicado
DESCOBERTA: mcp-builder existia na biblioteca ChatGPT, mas nao era filho canonico da Skill Mae CentralDark.
HIPOTESE: incorporar o pacote real como filho canonico permite owner, catalogo, checkpoint e FULLSYNC sem criar um segundo builder.
CAUSA: ausencia do owner mcp-builder em Skills/ e nos indices canonicos da Skill Mae.
BASELINE_T0: ChatGPT instalado e visualmente aprovado; Git/Casa/Hermes sem owner filho mcp-builder.
MENOR_DELTA: criar o filho com o pacote real, olho CentralDark, registrar catalogo/indice e sincronizar superficies autorizadas.
TESTE: validar pacote completo; readback dos arquivos; comparar hashes Casa/Hermes/ChatGPT quando disponiveis.
RESULTADO_T1: PENDENTE_ATE_FULLSYNC
CONTRAPROVA: nao declarar referencias internas ausentes como presentes; nao declarar runtime MCP criado ou executado.
EVIDENCIA_SHA256: PENDENTE_ATE_PACOTE_VALIDADO
RECIBO: https://github.com/ServerVpss/CentralDark/pull/2280
STATUS: EM_ANDAMENTO
DEPENDENCIAS: Skill Mae; skill-synchronization; biblioteca ChatGPT existente; Hermes/Casa
ULTIMO_PASS: ChatGPT visual — olho dourado confirmado pelo CHEFE
NEXT_CURSOR: PUBLICAR_FILHO_NO_HEAD_2280_E_SINCRONIZAR_CASA_HERMES_CHATGPT
FIXED_POINT: PENDENTE
```

## Roadmap

- [ ] C01 — filho canonico publicado no HEAD do #2280.
- [ ] C02 — Skill Mae e catalogos apontam para o filho.
- [ ] C03 — pacote integral validado e SHA-256 registrado.
- [ ] C04 — Casa recebe o mesmo pacote sem sobrescrever writer alheio.
- [ ] C05 — Hermes descobre/carrega o filho pelo owner existente.
- [x] C06 — biblioteca ChatGPT exibe o olho CentralDark no `mcp builder`.
- [ ] C07 — readback nativo da entrada ChatGPT apos refresh.
- [ ] C08 — MAIN admitida e relida; somente entao FULLSYNC canonico pode fechar.

**NEXT_CURSOR:** `PUBLICAR_FILHO_NO_HEAD_2280_E_SINCRONIZAR_CASA_HERMES_CHATGPT`.
