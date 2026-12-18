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
npm ci --ignore-scripts --no-audit --no-fund   # lockfile versionado
node scripts/render.mjs \
  --input examples/centraldark-arquitetura.mmd \
  --output examples/centraldark-arquitetura.svg \
  --theme tokyo-night
```

**Exemplo gerado:** `skills/pretty-mermaid/examples/centraldark-arquitetura.{mmd,svg,png}`

**CURRENT 06/12:** a fonte `.mmd` foi reconciliada com EasyPanel/Contabo e WSL2. Os `.svg` e `.png` antigos permanecem snapshots de exemplo até nova renderização validada; não usar como mapa de produção. Consultar a fonte Mermaid e os owners SSH/EasyPanel.
— Arquitetura Casa ↔ GitHub ↔ VPS com tema tokyo-night.

## Preparação e validação local (Casa / Forja)

O wrapper existente `skills/mermaid_render.py` usa primeiro o renderer local. O
`package.json` e o `package-lock.json` em `skills/pretty-mermaid/` já contêm as
dependências necessárias: beautiful-mermaid e @resvg/resvg-js. Não instalar
globais nem versionar node_modules.

A partir de CentralDark-Core:

```bash
python skills/mermaid_render.py skills/pretty-mermaid/examples/centraldark-arquitetura.mmd --install-deps --svg arquitetura.svg --png arquitetura.png --ascii arquitetura.txt
```

O wrapper valida a saída e só substitui o destino após sucesso. O fallback
mmdc local é usado quando disponível; Kroki externo requer `--allow-external`
e autorização para enviar aquele conteúdo. Não enviar mapas internos a serviços
externos por falta de dependência. Para validar uma alteração, usar o mesmo
blob da fonte e registrar o renderer, seu lockfile, a saída e a prova visual.
Se falhar, preservar os exports anteriores e marcar RENDER=FAIL/UNKNOWN;
não substituir o desenho nem declarar runtime PASS.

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
