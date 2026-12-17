# Release do Plugin — preparação e gates

O workflow histórico `CentralDark-Core/.github/workflows/obsidian-plugin-release.yml` está abaixo do Core, não em `.github/workflows` na raiz Git. Não conte com disparo automático nessa posição: confira o workflow efetivamente registrado e o executor autorizado antes de publicar.

## Cortar uma nova versão

1. Bumpar `version` em `manifest.json` (ex: `0.4.0` → `0.5.0`).
2. Adicionar entrada no topo do `CHANGELOG.md` no formato:
   ```md
   ## v0.5.0 (2026-07-06)
   - descrição da mudança
   - outra mudança
   ```
3. Buildar e gerar manifestos do auto-updater:
   ```bash
   npm run build
   node gerar-release-assets.mjs
   ```
4. Proponha os arquivos de release pelo PR autorizado, com o código e a prova de preservação do bundle instalado:
   ```bash
   git add manifest.json changelog.json checksums.json main.js src/
   git commit -m "release(plugin): v0.5.0 <resumo>"
   ```
5. Só marque a publicação como concluída após conferir a tag e os três assets (`main.js`, `manifest.json`, `styles.css`) no canal publicado e verificar o manifesto servido ao plugin. O `index.html` privado e `data.json` ficam fora da release.

## Recuperação e rollback

Use a rota de publicação autorizada, sem remover tag ou release existente por padrão. No Obsidian, o rollback lê o backup em `PLUGIN_DIR/.backup` pelo adaptador do vault; não escreve no histórico do GitHub nem toca no `index.html` privado ou no `data.json`. Teste primeiro em uma cópia sem credenciais.

## Convenções

- **Tag:** `obsidian-plugin-v<semver>` (prefixo separa de outras tags do monorepo).
- **Assets obrigatórios:** `main.js`, `manifest.json`, `styles.css`.
- **Runner:** `self-hosted` (padrão do repo).
- **Guardas:** valida SHA-256 antes de publicar; recusa release se checksum não bate.

## Como o auto-updater consome

O autoatualizador usa o endpoint de release configurado nas opções do plugin (padrão: função `plugin-release`) para ler o manifesto, o changelog, os checksums e os assets. Essa função lê arquivos do repositório; o feed `/api/graph` é uma rota separada. O código e o manifesto em `main` não comprovam qual versão foi servida no ambiente real.
