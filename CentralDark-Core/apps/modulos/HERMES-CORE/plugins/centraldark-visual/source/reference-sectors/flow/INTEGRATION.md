# Integração do editor nativo de fluxos

O editor fica no owner existente `cockpit-bridge/control-room/flow`. O canvas preserva a seleção, o drop, o encaixe visual e a navegação por teclado do CRM, mas o rascunho permanece local ao workspace do Cockpit. A preparação só começa pelo botão do usuário e termina no compositor Hermes nativo; não envia nem agenda a mensagem.

## Origem visual e destino

Fonte CRM somente leitura: `F:\CentralDark\CentralDark-Core\apps\DeskcommCRM-LAB\app\app\webhooks\automacoes\[id]\_components`.

| Origem CRM | Destino no desktop |
| --- | --- |
| `CanvasDaAutomacao.tsx` e `DesignerDeAutomacao.tsx` (seleção, drop, fit e teclado) | `CanvasDoHarness.tsx` |
| `CaixaDaAutomacao.tsx` | `CaixaDoHarness.tsx` |
| `PaletaDaAutomacao.tsx` | `PaletaDoFluxo.tsx` |
| `PainelDaCaixa.tsx` | `PainelDaCaixa.tsx` |
| `visual.ts` | `visual.ts` |
| `PainelDaCaixa.test.tsx` | Comportamento consultado; testes nativos do desktop ficam em `native-organogram-flow.test.tsx` e `draft-model.test.ts`. |

O código visual adaptado é acompanhado do `NOTICE.md` integral. O modelo de rascunho, o organograma nativo, o armazenamento no workspace e a preparação no compositor pertencem ao desktop e não importam backend, webhook, scheduler ou executor do CRM.

## Limites operacionais

- `NativeOrganogramFlow` projeta somente estados/pulsos admitidos por `organogram-live.ts`; papéis organizacionais permanecem estáticos.
- `FlowDraft` é edição visual local. A chave `centraldark-harness-cockpit-workspaces-v1` preserva propriedades antigas e outros rascunhos.
- `prepareOrganogramDraft` confirma request, owner, mount e draft scope; escreve uma vez no compositor existente e confere a leitura. Não há autosend.
- O provider `openai-codex` não é apresentado como launcher CLI ou filho Hermes.
