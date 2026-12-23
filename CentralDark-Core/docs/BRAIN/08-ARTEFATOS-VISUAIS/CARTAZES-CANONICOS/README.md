---
id: centraldark-cartazes-canonicos
status: canonico
owner: visual-design-method
authority: SEGREDO-CHEFE
updated: 2026-08-24
tags: [centraldark, cartazes, arquitetura, memoria, grafo, hermes]
---

# Cartazes canônicos da CentralDark

Aqui os quatro cartazes deixam de ser imagem solta e passam a ser **testemunhas visuais do mesmo sistema**. A palavra final continua nos owners textuais e executáveis; cartaz explica, manifesto liga, teste confere.

## Uma Casa, um cérebro, um espelho

```mermaid
flowchart TD
    A["SEGREDO/CHEFE<br/>intenção"] --> B["Git + owners<br/>cérebro canônico"]
    B --> C["CASA-VAULT/00-CANONICO<br/>segundo cérebro = espelho"]
    B --> D["Índices reconstruíveis<br/>vetor + grafo + GraphRAG"]
    D --> E["HERMES/CLI/Mordomo<br/>execução"]
    E --> F["Site + app + VPS<br/>consumidores promovidos"]
    F --> G["evidência + recibo"]
    G --> B
    %% CD26_INFRA_SCOPE: consumidor promovido exige prova no alvo real
    CD26_FORJA["Forja local: openKylin WSL2"]
    CD26_VPS["Contabo externa: EasyPanel / Docker"]
    CD26_GATE["MAIN != deploy<br/>promocao autorizada + readback"]
    B -. "fonte canonica" .-> CD26_FORJA
    B -. "somente delta autorizado" .-> CD26_GATE
    CD26_GATE -. "quando comprovado" .-> CD26_VPS
    CD26_VPS -. "prova especifica" .-> G
    CD26_GATE -. "condicao de promocao" .-> F
    click CD26_VPS "https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/infra/easypanel/README.md" "Infraestrutura CURRENT"
    classDef cd26pending fill:#fff3d4,stroke:#aa791e,color:#543b13
    class CD26_GATE cd26pending
```

Oxe, o pulo do gato é este: **segundo cérebro não é segundo dono**. Obsidian, vetor, grafo e GraphRAG são espelhos ou índices reconstruíveis. Se divergirem, vence o owner canônico mais novo e provado.

O contrato fixa onde o espelho deve morar, mas o CI Linux não enxerga o disco `E:`. Por isso o gate declara `SECOND_BRAIN_RUNTIME=NOT_PROVEN`; somente um recibo executado no Windows pode mudar esse estado.

## Os quatro cartazes

| ID | Cartaz | Função semântica | Dono textual |
| --- | --- | --- | --- |
| CD-POSTER-01-PAPAGAIO | [Casa sem papagaio](./01-casa-nao-acredita-em-papagaio.webp) | firewall epistemológico | [Contrato de reconciliação](../../../CONSCIENCIA/CONTRATO-RECONCILIACAO-ANTES-DE-CRIAR.json) |
| CD-POSTER-02-CAJADO | [Cajado da correção](./02-cajado-da-correcao.webp) | pipeline canônico de artefato | [Design system](../../../CONSCIENCIA/ARQUITETURA/DESIGN-SISTEMA.md) |
| CD-POSTER-03-TRAJETORIA | [Trajetória vivida](./03-trajetoria-vivida.webp) | ciclo de aprendizado | [AGENTS](../../../../AGENTS.md) |
| CD-POSTER-04-ARQUITETURA | [Arquitetura operacional](./04-arquitetura-operacional.webp) | topologia da Casa | [Mapa do cérebro](../../../CONSCIENCIA/MAPA-DO-CEREBRO.md) |

A imagem [semantic-graph-observed-20260824.png](./semantic-graph-observed-20260824.png) é fotografia de uma projeção observada. Ela pode ajudar auditoria visual; não manda na Casa.

As cópias no Git usam WebP Q92 para não transformar o repositório em caminhão de bytes. O manifesto preserva dois hashes: `source_sha256` do PNG entregue pelo CHEFE e `sha256` da projeção WebP guardada no Git. Assim a origem não some e o consumo continua leve.

## Rota única de reutilização

1. O [manifesto](./manifest.json) fixa identidade, hash, dimensão, função, claims e relações tipadas.
2. O [método visual](../../../../.agents/skills/visual-design-method/SKILL.md) reutiliza esses cartazes como referência, sem copiar texto alucinado da imagem.
3. O [design system](../../../CONSCIENCIA/ARQUITETURA/DESIGN-SISTEMA.md) governa família visual e temas; cartaz não cria paleta paralela.
4. O [sync CASA–Obsidian](../../../ARQUITETURA/HERMES-CASA-OBSIDIAN-SYNC.md) espelha `docs/BRAIN` para `CASA-VAULT/00-CANONICO`.
5. Vector memory, knowledge compiler, Grafo Vivo, GraphRAG e painel consomem ou projetam a mesma verdade; não viram autores.
6. Site, `.exe` e VPS só recebem o que foi promovido e provado. Arquivo no Git não prova runtime físico.

## Semáforo que presta

| Estado público | Cor/sinal | Significado |
| --- | --- | --- |
| PROVED | verde | evidência reproduzível passou |
| FAILED / BLOCKED | vermelho | falhou ou está bloqueado |
| NOT_PROVEN | preto | ainda não existe prova suficiente |
| QUARANTINED | cadeado | material isolado, sem autoridade |
| FORGE_IN_PROGRESS | fogo | trabalho em curso, ainda sem PASS |

Amarelo pode existir **dentro do motor** como estado técnico intermediário. Na porta da Casa, amarelo nunca vira PASS.

## Regra do cajado

`imagem → manifesto/Markdown → diagrama editável → pacote gerado`

O ZIP é entrega derivada, não fonte de verdade. O repositório preserva os componentes editáveis; o pacote é regenerado e recebe recibo externo.

## Contraprova

Execute:

```bash
node .agents/skills/visual-design-method/scripts/validate-canonical-posters.mjs
node --test tests/canonical-posters.test.mjs tests/visual-owner-contract.test.mjs
```

Se um byte do cartaz mudar, um elo sumir, um owner deixar de existir ou surgir um quinto cartaz canônico sem contrato, o portão fecha.


## Entrada obrigatória de novas artes

Toda arte criada no contexto CentralDark (por ChatGPT/SOL, Codex, Hermes ou outras superfícies) deve ter um registro neste acervo canônico, sem criar biblioteca, owner ou HUD paralelo. Não presumir que imagem gerada em chat foi fisicamente enviada ao Git.

**Fluxo:** criar arte → preservar arquivo original e fonte/origem → medir dimensões e SHA-256 → depositar cópia na pasta canônica sob `CANDIDATAS/` enquanto o contrato não permite promoção → registrar proveniência, intenção e estado → promover ao `manifest.json` somente depois de adicionar o arquivo Git, preencher hashes/relações e passar `validate-canonical-posters.mjs` e testes do mesmo SHA. Jamais marcar PROVED apenas por existir imagem ou caminho na Library.

Os quatro cartazes existentes mantêm identidades e hashes. Um quinto cartaz canônico exige atualização do validador e testes do owner `.agents/skills/visual-design-method`, não alteração oportunista dos quatro originais. Se a ferramenta não puder transferir o binário para o GitHub, preservar no acervo persistente e marcar `GIT_ASSET=PENDING`, informando o caminho exato. O espelho Obsidian só é PASS com readback da Casa.

### Entrada registrada em 2026-10-12

- Arte: **CentralDark — Nosso modo de trabalhar / fluxo operacional unificado**.
- Origem: imagem gerada na conversa ChatGPT/SOL em 2026-10-12; arquivo original disponível como anexo gerado.
- Estado: `LIBRARY_SAVED=PASS; GIT_ASSET=PENDING; MANIFEST_PROMOTION=NOT_PROVEN; CASA_MIRROR=UNKNOWN`.
- Acervo persistente (Library): `/CENTRALDARK/docs/BRAIN/08-ARTEFATOS-VISUAIS/CARTAZES-CANONICOS/CANDIDATAS/2026-10-12-centraldark-modo-de-trabalhar.png`.
- Não chamar esta entrada de quinto cartaz canônico até que o binário esteja fisicamente no Git e os gates passem.
