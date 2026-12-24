# Textos nativos de Aparência e Notificações

## #OBSERVACOES#

- Owner: `apps/desktop/src/app/settings` e o seletor compartilhado `app/discovery/make-it-yours.tsx`.
- `doc_ref`: `apps/desktop/docs/centraldark-settings-copy.md`.
- Data UTC: 2026-12-22.
- Escopo: labels observados no recibo `r20y-settings-inspection.json`, mais o conjunto fechado de sons do mesmo seletor.
- Efeito: tradução de apresentação em PT-BR por `settingsPagesCopy`, sem mudança nos IDs, temas, áudio, seleção ou persistência.
- Recibo de origem: SHA-256 `3428de9f4967e11e5c2558f8731035a3b082459ad7f122a5cca0a621447ec410`.

## Mudança

O catálogo `settingsPages` recebe 31 folhas de texto: duas direções da faixa de imagens de fundo, descrições dos 14 temas embutidos e rótulos dos 15 sons nativos. Os textos portugueses ficam em `pt-br.messages.json`. O módulo já participa do exportador de chaves e da prova de completude; não há novo resolver ou namespace.

Os outros idiomas conservam os textos ingleses que esses controles exibiam antes. Pacotes de idioma continuam usando o resolver existente.

A galeria localiza uma descrição apenas quando nome, label e descrição correspondem ao tema embutido e a entrada não é um tema instalado pelo usuário. Nome e label do tema permanecem iguais. A busca aceita a descrição exibida e a descrição original. Metadados do Marketplace, temas importados e dados do usuário passam intactos.

O seletor de sons compara o ID e o nome canônico antes de escolher o rótulo traduzido. `COMPLETION_SOUND_VARIANTS`, suas funções `play`, o ID persistido e o fluxo de prévia permanecem no owner nativo. Um nome desconhecido conserva seu texto.

## Verificação focal

Os testes originais de modos/rolagem, galeria e som permanecem. As fixtures agora declaram inglês para suas expectativas existentes. Novos casos usam o provider real para verificar PT/EN, os dois sentidos da rolagem, as descrições embutidas, um tema do usuário com descrição idêntica à original e todos os IDs/rótulos/funções de som.

Gates após a integração autorizada:

1. `src/app/discovery/make-it-yours.test.tsx`.
2. `src/app/settings/appearance-settings.theme-gallery.test.tsx`.
3. `src/app/settings/notifications-settings.test.tsx`.
4. `src/i18n/pt-br.test.ts` (completude explícita das 31 folhas).
5. Typecheck nativo do mesmo workspace.

Este delta foi preparado em stage separado durante o snapshot C13. A preparação não executa UI, build, áudio, teste nativo, aplicação de fontes ou escrita de perfil.
