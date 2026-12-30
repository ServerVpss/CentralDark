# CentralDark · Sala de Controle — plugin independente

Hermes oficial permanece intocado. `npm ci --legacy-peer-deps --ignore-scripts` e `npm run build` criam `package/desktop/plugin.js` com dependências próprias encapsuladas; React e SDK são os singletons fornecidos pelo host. CSS é registrado e removido com o plugin. O backend read-only chama o handler de telemetria nativo, sob a autorização normal do plugin. O pacote pode ser instalado no diretório nativo `$HERMES_HOME/plugins/centraldark-visual/`; não há necessidade de editar fontes do Hermes, recompilar seu Webapp para atualizar o plugin ou abrir porta.

Os seis grupos usam rotas e menu nativos do SDK. O ROV é uma contribuição independente da Biblioteca original. O mascote nativo permanece independente.

## Prova e limites

Base oficial: `4596b6bd3a1c8cf4a8da0d7a66d4fb112394d178`. Pacote de instalação: `CentralDark-Core/apps/modulos/HERMES-CORE/plugins/centraldark-visual/package/`. O instalador nativo reconhece as duas metades. O único switch no Market alterna a interface; o backend não registra ferramentas nem hooks. O botão de configurações preserva o Ragnarok e a desativação elimina o CSS. Build: Node 26.15.1 + esbuild 0.28.2, `npm ci --legacy-peer-deps --ignore-scripts`, `npm run build`. Depois de salvar a extensão, usar **Reload desktop plugins** no Market/paleta em Webapp; sem rebuild da base nem reinício do motor. A recarga automática no browser não está comprovada. O menu em grupos usa páginas nativas em vez de flyouts do fork.

SHA256 plugin.js: `7833f2cb2e478b230989d6b9d71dd9511471e52b2b4d256f43f922f3b478fbbd`.

## Implantacao comprovada

CHEFE aprovou a base oficial e os menus do SDK. O pacote foi instalado no HERMES_HOME da VPS, e o Obsidian autenticado renderizou os seis grupos, Sala de Controle e Revisao Noturna. OFF/ON preservou a barra original e restaurou a Casca. A paleta Reload desktop plugins mostrou a mudanca real no ensaio; recarga automatica nao ocorreu. A producao utiliza build oficial estatico, sem Vite HMR. Rastro: `CentralDark-Core/apps/modulos/checkpoint/HERMES-CORE.md`.
