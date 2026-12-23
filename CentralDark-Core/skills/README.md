## Subtração da biblioteca duplicada — 23/12/2026

Por ordem do CHEFE, a fonte canônica de skills do Core é `CentralDark-Core/.agents/skills/`, como já resolve `scripts/skill-sync-check.sh`. A biblioteca `CentralDark-Core/skills/` deixa de ser uma cópia integral: foram retirados 4.948 arquivos com mesmo caminho relativo, modo e blob Git na fonte canônica. Restam 116 arquivos exclusivos e 16 variantes divergentes (132 arquivos); seu conteúdo e paths foram preservados nesta rodada, sem escolher uma variante por inferência. Consultar a fonte canônica para os arquivos retirados. Não recriar o espelho, não ampliar opt-in de sync, não interpretar bytes em Git como skill carregada. A biblioteca `skills/` na raiz do monorepo Hermes e o runtime Hermes permanecem fora do corte. Base de prova: `61fe2e4e6de5f20a193f59c1bc22703f1aa1a4ae`.

# Skills Mermaid Integradas — CentralDark

Duas skills de diagramação Mermaid integradas na Casa, cada uma com foco diferente.

## 1. `skills/mermaid-skill` (Agents365)

Gera `.mmd` e exporta via **Kroki API** (curl, sem browser) ou `mmdc` local.
Validação obrigatória antes de exportar. Suporta 17+ tipos.

**Uso rápido:**
```bash
# Validar + SVG via Kroki (sem instalar nada)
curl -s -X POST -H "Content-Type: text/plain" \
  --data-binary @skills/mermaid-skill/examples/centraldark-fluxo-canonico.mmd \
  https://kroki.io/mermaid/svg -o saida.svg
```

**Exemplo gerado:** `skills/mermaid-skill/examples/centraldark-fluxo-canonico.{mmd,svg,png}`
— Fluxograma do ciclo canônico !CENTRALDARK → REALITY_JUDGE.

## 2. `skills/pretty-mermaid` (imxv)

Render local com Node.js, **15 temas** (tokyo-night, dracula, nord...), suporta
SVG / PNG / ASCII terminal. Não precisa de browser.

**Uso rápido:**
```bash
cd skills/pretty-mermaid
npm install   # 1x
node scripts/render.mjs \
  --input examples/centraldark-arquitetura.mmd \
  --output examples/centraldark-arquitetura.svg \
  --theme tokyo-night
```

**Exemplo gerado:** `skills/pretty-mermaid/examples/centraldark-arquitetura.{mmd,svg,png}`

**CURRENT 06/12:** a fonte `.mmd` foi reconciliada com EasyPanel/Contabo e WSL2. Os `.svg` e `.png` antigos permanecem snapshots de exemplo até nova renderização validada; não usar como mapa de produção. Consultar a fonte Mermaid e os owners SSH/EasyPanel.
— Arquitetura Casa ↔ GitHub ↔ VPS com tema tokyo-night.

## Como escolher

| Necessidade | Skill |
|---|---|
| Validação rápida, zero install (curl) | `mermaid-skill` (Kroki) |
| Tema bonito, ASCII terminal, batch | `pretty-mermaid` |
| PDF | `mermaid-skill` (mmdc local) |
| 17+ tipos + multi-agent | `mermaid-skill` |

## Diagramas de exemplo (nesta pasta)

- `centraldark-fluxo-canonico.*` — ciclo canônico (agents365/Kroki)
- `centraldark-arquitetura.*` — arquitetura 3 camadas (imxv/pretty-mermaid)

Ambos renderizados e inspecionados (vision): legíveis, sem sobreposição.
Pequeno ajuste cosmético sugerido no diagrama 2: aumentar margem esquerda
para não cortar "AUTO-DESTILADOR".
