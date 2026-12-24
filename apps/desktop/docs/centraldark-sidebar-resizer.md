# Área útil e foco da alça de largura — R20Y

### #OBSERVACOES#

- Owner: /root/test_review; reconciliação documental: /root/persistence_review; aplicação e prova nativa: /root.
- Data UTC: 2026-12-22.
- doc_ref: apps/desktop/docs/centraldark-sidebar-resizer.md.
- Escopo: somente o CSS da alça do globalnav hospedado. Documento próprio do overlay após restauração, sem alterar o README do plugin.
- Aceite: conferir o recibo de aplicação, os hashes e a prova nativa definidos abaixo. O estado de execução pertence aos recibos e ao checkpoint.

### Causa medida e owner

O probe M3 encontrou uma caixa de 6 px, porém só a faixa interna atingia a alça. A posição central e a externa atingiam o nav ou o painel. O drag 345 → 283 confirmou o handler, mas não comprovou uma área útil equivalente.

No M1, NativeShell.tsx coloca a alça cdos-resize como irmã do aside. native-shell.css define 12 px centrados na borda. O overflow:hidden do aside não recorta essa irmã. No M3, a div nativa global-nav-resize-handle fica dentro do nav ao qual native-sidebar.css acrescenta overflow:hidden. Portanto, a semelhança do CSS não implica a mesma área útil: a relação na árvore é diferente.

A geometria UIA M1 é evidência histórica do recibo r20y-m1-readonly, de 21:10–21:12 UTC. Não houve nova consulta UIA, input ou alteração no M1 nesta rodada. A revisão não depende de foto.

### Delta mínimo

A inserção em native-sidebar.css libera overflow apenas no globalnav Portal em altura normal. O scroll interno já mantém seus limites. A banda da alça passa a 12 px; o deslocamento de -7 px compensa a borda de 1 px do nav e centra a banda na borda externa. A linha de 2 px é centralizada nessa banda, e o foco usa offset de -2 px.

As duas condições nativas de viewport curto permanecem com seu overflow/scroll e posicionamento fixed. O delta só recalcula o centro horizontal da banda de 12 px nesses casos. As regras de modo compacto e de sheets continuam responsáveis por ocultar ou desativar a alça.

Nenhum wrapper, estado, handler, z-index global, chave persistida ou componente genérico foi alterado. useGlobalNavResize continua dono de arraste, cancelamento, tooltip, anúncio acessível, recolhimento e expansão. A largura 283 é preferência da bancada, não constante nova do produto.

O contrato M3 preservado usa 56 px recolhido, 160–420 px expandido, setas em passos de 8 px, Enter/Espaço para alternar e Escape para fechar a dica. Tab ativa o foco de teclado. Home/End e passo de 20 px pertencem ao owner M1 e não foram transplantados.

### Prova nativa após aplicação pelo root

1. Revalidar a página principal, o nav e a alça atuais. Registrar caixa, role, tabIndex, aria-valuenow, largura do nav, escala, overflow e regras aplicadas. Esperado na bancada: 283 px de largura e banda de 12 px centrada na borda, com tolerância de 0,5 px.
2. Fazer hit-test em cinco posições horizontais da banda: 0,5 / 3 / 6 / 9 / 11,5 px a partir da esquerda. Usar quatro alturas distintas dentro da caixa, incluindo a faixa superior, o meio e perto do fim. Todos os pontos precisam atingir a alça ou um descendente; não aceitar somente a faixa interna.
3. Fazer drags normais nos dois sentidos, por exemplo 283 → 307 → 259 → 283. Conferir aria-valuenow e largura real depois de cada gesto. Não usar force, setter de store, alteração de storage ou evento sintético como substituto do gesto.
4. Alcançar a alça por Tab e conferir foco, :focus-visible e outline computado. Aplicar ArrowRight e ArrowLeft, verificando +8 e retorno; Enter recolhe, Espaço expande para a largura lembrada; Escape fecha a dica. Só enviar teclas após confirmar que a alça é o elemento ativo.
5. Confirmar retorno a 283, Sala ativa e rótulos PT. Conferir que a faixa externa não intercepta controles adjacentes fora dos 12 px e que recolher/expandir continua disponível. Preservar os resultados negativos no recibo.

O comportamento de viewport curto e compacto permanece sujeito às condições nativas existentes. O delta não altera display, position, pointer-events nem as decisões de colapso dessas regras.

### Guardas e evidência

- Base CSS: 8fc4593e3c0df20ce1b6ea77d7fd46132a33d7fa709b14a3d6b207d01e52b32d — 18.613 bytes.
- Stage CSS: f74f1791726744e86656174996005a1185f6e2fc1ceef4c9e3f05daa091ca877 — 20.318 bytes.
- Apenas uma inserção de 1.705 bytes. Removê-la reconstrói a base exatamente, inclusive seus finais de linha.
- Manifesto: r20y-resizer-stage/manifest.json; recibo: preparation-receipt.json.
- O recibo de preparação documenta o readback do delta. Aplicação, testes e prova nativa são registrados em recibos próprios; este documento define o contrato de aceite.
- simplified-global-nav.test.tsx contém expectativas antigas de 80/240 em alguns casos. A suíte não foi alterada ou usada como PASS desta correção CSS.

Fontes da causa: NativeShell.tsx e native-shell.css no fixture M1; simplified-global-nav.tsx, native-sidebar.css e portal-shell.css no candidato; r20y-panel-proof.json.resizeProbe, r20y-sidebar-adjust.json e r20y-m1-readonly/sidebar-review.json.
