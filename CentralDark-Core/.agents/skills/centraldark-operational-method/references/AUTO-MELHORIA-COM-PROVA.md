# Autoatualização, autocura e crescimento com prova — CentralDark

**Responsável:** `centraldark-operational-method`. **Local prioritário:** Windows Casa. **Gatilhos:** criação, edição ou retirada de arquivo sob esta skill; melhoria operacional comprovada; `!michelin` quando houver exigência de prova deliberada.


<!-- CENTRALDARK_MCCC_TRANSICAO_FERRAMENTAS_20261213 -->
### Cristal: transição entre ferramentas e antecipação

**Decisão CHEFE, 13/12/2026.** Evoluir !MCCC, !EVOLVE e !ANTECIPAR existentes. Preservar objetivo, autorização, owner, escritor, estado e prova quando trocar ferramenta, contexto, runtime, sessão, agente ou modelo. Capability primeiro, ferramenta depois. Não criar orquestrador, scheduler, memória, fallback de autorização, porta de entrada ou verificador concorrente.

**Receita de execução.** Recuperar intenção e último PASS/NEXT_CURSOR no checkpoint existente; fixar repo/ref e fingerprint material (identidade da conta/workspace, alvo, sessão, controle, estado, capacidade e permissões). Reutilizar a receita comprovada somente se premissas permanecerem válidas. Escolher a rota autorizada de menor risco e custo que prova o mesmo efeito: API/MCP/CLI para operação semântica; interface nativa quando a ação depender dela; UIA para leitura e Halo+Cua para operação visual conforme a receita existente; especialistas para leitura/teste disjuntos, com um escritor por escopo. Não confundir seleção de rota com autorização de efeito.

Antes de agir, medir T0 e condições do alvo. Executar menor delta, registrar resultado e readback independente. Se falhar, classificar: identidade/alvo; disponibilidade; capacidade ou contrato do controle; dados/parâmetro; dependência; concorrência; autorização; cota; efeito incerto. Recuperar apenas o cone afetado: conferir primeiro efeito/recibo, desfazer somente a própria mudança comprovadamente reversível se preciso, corrigir causa ou trocar por rota equivalente autorizada. Em efeito incerto não repetir mutação antes de reconciliar; em cota respeitar Retry-After; em bloqueio obrigatório parar naquele escopo, não trocar canal para burlá-lo. Em nova sessão, preservar o último verde. Comparar o efeito esperado e invariantes, não apenas saída, duração ou botão desativado.

**!ANTECIPAR no mesmo ciclo.** Mapear dependências e ações independentes pelo owner existente, não criar fila paralela. Antes de esperar, executar diagnóstico útil limitado (jobs/run/labels/grupo/permissão/concorrência, dependência e runtime efetivo), preparar trabalho independente autorizado, registrar hipótese e teste discriminante. Um vermelho bloqueia apenas dependentes. Não cancelar, rearmar, abrir acesso ou ignorar gate sem a autoridade e o contrato aplicáveis. Se não houver outra ação útil, registrar causa, evidência, owner e NEXT_CURSOR; não sondar indefinidamente. Executar frente independente, não simular execução assíncrona.

**17 achados e regras de replay (a prova histórica não é teste desta revisão).** Origem: [F04 #2280](https://github.com/ServerVpss/CentralDark/pull/2280#issuecomment-7665642235) e [aceite visual C05](https://github.com/ServerVpss/CentralDark/pull/2280#issuecomment-7665264226). Classificar cada ganho MELHOR/IGUAL/PIOR/UNKNOWN conforme EVOLVE, guardar descobertas materiais no checkpoint/RASTRO e Aprendizados/Lembranças existentes. Os itens abaixo são especificação de replay, não 17 novos PASS.

| ID | Ocorrência | Reutilização / guarda |
| --- | --- | --- |
| F01 | reconhecimento monitores | recuperar fingerprint vivo; invalidar só cone alterado |
| F02 | janela minimizada | restaurar apenas HWND confirmado; não duplicar app |
| F03 | busca vazia no app, entrada no web | confirmar conta/workspace/superfície e permissão; vazio não prova ausência |
| F04 | abas navegador | manter guias e rascunhos alheios; navegação de alvo verificado; recuperar erro próprio |
| F05 | UIA por controle | verificar patterns, identidade, foco e disponibilidade; usar Halo+Cua na ação visual conforme owner |
| F06 | leitura parcial do editor | TextPattern.DocumentRange quando suportado; validar começo/fim/bytes por leitura independente; não salvar substituição incerta |
| F07 | colagem com marcadores literais | desfazer só a própria inserção, validar texto e quebras antes de salvar |
| F08 | seletor de arquivos | resolver diálogo, foco e caminho; não digitar na barra de outra janela; cancelar apenas o próprio rascunho |
| F09 | botão Salvar desativado | provar persistência reabrindo/relendo o mesmo recurso; botão não prova gravação |
| F10 | leitores discordantes | hipótese de cache, conta, truncamento ou revisão; medir cada leitor; não declarar cache como causa sem teste |
| F11 | Get-FileHash indisponível | SHA-256 dos mesmos bytes por API .NET ou Python existente; não instalar ferramenta por ritual |
| F12 | limite do conector | reaproveitar objetos/recibos e lotes faltantes com lease, respeitar cotas |
| F13 | checkout dirty | backup comprovado, patch localizado e merge-file; nunca sobrescrever staged/deltas alheios |
| F14 | PR conflitante | resolvedor canônico, base comum/MAIN/HEAD, deltas compatíveis e same-HEAD; não aceitar ambos cegamente |
| F15 | runtime Hermes | selecionar ambiente PM comprometido antes de inferir dependência ausente; medir import e skill_view separadamente |
| F16 | CI queued | distinguir job/runner elegível/online/idle/política/concurrency; investigar e continuar independentes |
| F17 | fechamento | inventariar próprios processos/guias/clipboard/Halo/Cua/temporários, aplicar faxina autorizada e readback; não destruir trabalho alheio |

**Matriz de 30 cenários de validação.** Congelar aceite, T0 e versão antes da execução; usar as suítes existentes dos owners, fixtures isoladas e runtime real quando a prova exigir. P=positivo; N=negativo; A=adversarial; R=regressão; T=retomada. Todos os casos são PENDENTES até seu próprio recibo. Uma sonda de fonte, fixture ou documentação não equivale a consumo real. !MUTAÇÃO altera apenas fixture/candidato isolado, nunca gate de produção; o teste deve rejeitar falso PASS, e a mutação deve ser revertida. Contraprova independente é obrigatória para promoção de receita e FIXED_POINT.

| Caso | Tipo | Entrada/perturbação | Efeito/contraprova exigidos |
| --- | --- | --- | --- |
| C01 | P | fingerprint válido | reutilizar alvo; readback identidade e geometria |
| C02 | N | HWND expirado | invalidar cone; zero input no alvo antigo |
| C03 | A | dois chats mesmo PID | distinguir HWND/conta; nenhum envio ao outro |
| C04 | R | janela minimizada e draft alheio | restaurar só alvo; draft e outras guias intactos |
| C05 | T | troca de modelo/sessão | recuperar mesmo intent/receipt; não redescobrir verdes |
| C06 | P | inserção localizada com pattern suportado | texto esperado, hash/readback, um save |
| C07 | N | pattern ausente ou readonly | sem input cego; fallback autorizado ou BLOCKED |
| C08 | A | editor virtualiza texto e oculta fim | bloquear substituição sem readback integral |
| C09 | R | colagem literal CR/LF inválido | undo próprio, corrigir e preservar conteúdo original |
| C10 | T | picker perde foco ou ação incerta | reconciliar alvo/rascunho; zero reenvio cego |
| C11 | P | ferramenta primária disponível | menor rota autorizada; efeito idêntico |
| C12 | N | ferramenta ausente | usar equivalente autorizado; declarar limite se nenhum |
| C13 | A | autorização negada ou 429 | não contornar por outra conta/canal; preservar retry-after |
| C14 | R | Get-FileHash indisponível | hash .NET/Python igual no mesmo arquivo; sem instalar |
| C15 | T | despacho interrompido após blob | recuperar recibos/ref; criar só faltantes |
| C16 | P | PR com lease e blobs estáveis | commit atômico; readback paths e HEAD |
| C17 | N | HEAD mudou antes do publish | lease rejeita; zero force e preservação do escritor |
| C18 | A | dirty alheio no mesmo checkout | backup e patch por âncora; conflito bloqueia só cone |
| C19 | R | MAIN e PR alteram hunk compatível | resolvedor existente, teste discriminante e same-HEAD |
| C20 | T | inventário de PR truncado | completar por páginas/Git nativo; contagem e fim comprovados |
| C21 | P | runner permitido e ocioso | job atribuído; nome/grupo/labels e log do mesmo HEAD |
| C22 | N | runner offline ou ocupado | diagnóstico separado, fallback elegível conforme owner |
| C23 | A | runner online porém workflow proibido | não ampliar acesso; escolher rota hospedada autorizada |
| C24 | R | dependência ausente no Python avulso, presente no PM | localizar seleção efetiva e importar nela; sem pip avulso |
| C25 | T | gate pendente e frente independente | investigar causa e continuar independente; sem falso merge |
| C26 | P | pacote íntegro em todas superfícies autorizadas | manifesto/hashes, readback e loader separados |
| C27 | N | save web ok, leitor nativo antigo | manter estados distintos; testar cache/revisão antes de PASS |
| C28 | A | pacote contém referência inexistente ou blob truncado | rejeitar completude falsa; preservar bytes e cursor |
| C29 | R | uma superfície desatualizada ou cleanup alheio | corrigir apenas divergência própria; preservar verdes e backups |
| C30 | T | nova execução do mesmo cristal | replay mesma intenção, prova comparável, contraprova e recibo |

**Fontes externas consultadas (princípios, não novas dependências):** [Google SRE postmortem](https://sre.google/sre-book/postmortem-culture/), [Temporal durable workflows](https://docs.temporal.io/workflows), [AWS idempotent retries](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/), [Microsoft UIA DocumentRange](https://learn.microsoft.com/en-us/dotnet/api/system.windows.automation.textpattern.documentrange), [Playwright actionability](https://playwright.dev/docs/actionability), [GitHub runner routing](https://docs.github.com/en/actions/reference/runners/self-hosted-runners), [Hermes PM e atualização](https://github.com/NousResearch/hermes-agent/blob/main/website/docs/getting-started/updating.md). Não inferir que esses produtos foram instalados. Usar !EVOLVE e o verificador existente; só promover cristal repetido com prova equivalente.

**Contraprova focal da rodada:** [RASTRO CI #2271](https://github.com/ServerVpss/CentralDark/pull/2271#issuecomment-7665925157) identificou inelegibilidade da porta de entrada; o replay do PM selecionado encontrou mcp-builder disponível, sem reinstalação. 23/23 do verificador e 15/15 SMART_ACK aprovados na base medida; a matriz nova conserva recibos próprios.
<!-- /CENTRALDARK_MCCC_TRANSICAO_FERRAMENTAS_20261213 -->

## Referências normativas

- Especificação pública do formato: https://agentskills.io/specification
- Manual oficial Hermes Skills: https://hermes-agent.nousresearch.com/docs/user-guide/features/skills
- **Regra de idioma:** TODO conteúdo novo ou editado de SKILL.md, instruções, aprendizados, descrições, registros e comentários próprios fica em **português**. Manter sem tradução apenas **identificadores técnicos**, comandos, propriedades de API, caminhos, nomes de modelos e URLs obrigatórios.
- O formato exige `SKILL.md` com metadados YAML (`name`, `description`) e admite subpastas `references/` e `scripts/`. O índice compacto aponta para detalhes sob demanda: não recarregar as 11 skills em todas as missões.
- Hermes oferece descoberta de skills por diretórios externos (`skills.external_dirs`), skills do projeto autorizado e carregamento progressivo. **Um arquivo estar no disco não comprova que um Hermes específico o carregou**; verificar a disponibilidade no runtime antes de atribuir essa capacidade ao agente.
- O Hermes prevê edição de skills com controles próprios (`skill_manage`) e aprendizagem a partir de fontes (`/learn`), mas qualquer incorporação deve preservar a skill canônica, evidências e aprovação aplicável; não usar para recriar o sistema.

## Contrato obrigatório: toda modificação tem explicação e rastro

Antes de registrar alteração funcional, exigir estes campos (em português):

| Campo | Pergunta que deve responder |
|---|---|
| `o_que` | Qual arquivo, capacidade ou comportamento mudou? |
| `por_que_fazer` | Que necessidade da intenção atual justifica a mudança? |
| `por_que_nao_fazer` | Por que não criar um segundo sistema, reescrever receita validada ou ampliar escopo? Quais alternativas foram descartadas? |
| `por_que_usar` | Por que usar o método ou comando reaproveitado? |
| `por_que_modificar` | Qual diferença técnica entre estado anterior e novo justifica editar? |
| `o_que_foi_modificado` | Qual é o delta exato, arquivo, origem e destino? |
| `prova` | Que teste, comando, log, artefato e estado real demonstram funcionamento? |
| `contraprova` | O que foi verificado para descartar falso positivo e regressão? |
| `veredito` | `PROVADO`, `PARCIAL`, `FAIL`, `UNKNOWN` ou `BLOQUEADO`. |
| `executado_em`, `criado_em`, `modificado_em` | Data/hora com fuso Bahia, coletadas da máquina e do evento, não inventadas. |
| `proximo_cursor` | Próxima ação material, se faltar algo. |

## Ciclo sem regressão — deliberado e recursivo

1. **Descobrir**: escanear recursivamente a árvore canônica, preservar cada caminho e hash, registrar data real de criação e modificação (filesystem Windows).
2. **Classificar**: novo/alterado/ausente, detectando referências Markdown quebradas e metadados de `SKILL.md` inválidos. Não apagar arquivos ausentes do histórico.
3. **Catalogar automaticamente**: gerar `catalogo/INDICE-VIVO.md`, `catalogo/ARQUIVOS-VIVOS.json`, `catalogo/VALIDACAO-AUTOMATICA.md` e `catalogo/HISTORICO-MUDANCAS.jsonl`; atualizar apenas **blocos delimitados** de `CATALOGO.md` e `INDICE-PESQUISA.md`, preservando descrições e demais seções já existentes.
4. **Autocura segura**: consertar links gerados **dentro da projeção do próprio índice**, nunca mudar links autorais ou código sem causa provada. Alertar sobre links antigos quebrados, sem adivinhar substitutos.
5. **Melhoria funcional**: só promover uma melhoria para a receita canônica após teste reproduzível + contraprova + readback do efeito (preferencialmente usando o mesmo Hermes Kanban existente). Mudanças apenas detectadas por hash são `NÃO_COMPROVADAS`, e ficam no histórico até evidência; nenhuma IA deve autocertificar por ter escrito o arquivo.
6. **Não perder o verde**: não alterar o comando `hermes kanban create` ou o perfil `default` já testados na Casa; preservar conteúdo e receitas funcionais sem sobrescrita; se houver erro, voltar ao último alvo comprovado e corrigir só o cone afetado.
7. **Regenerar**: sempre que mudar qualquer arquivo monitorado, repetir o catálogo; impedir loops ignorando arquivos gerados e blocos automáticos da própria projeção.
8. **Comprovar**: testar script PowerShell com parser, 2 varreduras consecutivas sem delta, links canônicos e ausência de alterações fora do escopo. Registrar hora e quantidade de arquivos, skills, alertas e deltas.

## Fórmula de execução Windows Casa

```powershell
$base = 'K:\.agents\skills\centraldark-operational-method'
powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $base 'scripts\atualizar-catalogo-self-healing.ps1')
```

Para avaliar sem escrever: usar `-SomenteVerificar`. Para execução automática, o Agendador de Tarefas da Casa chama **esse mesmo script**, periodicamente, sem novo serviço ou outro watcher paralelo.

**Agendamento comprovado no Windows Casa (24/10/2026):** tarefa `CentralDark-Skill-Catalogo-Autocura`, a cada **2 minutos**, principal interativo `SEGREDO\Administrador`. Teste manual pelo Agendador: `LastTaskResult=0`. A execução periódica ocorre enquanto a sessão interativa do usuário estiver disponível; esta configuração **não promete rodar enquanto o Windows estiver desligado ou sem sessão**.

## Registro da melhoria funcional — promoção protegida ao SKILL.md

O scanner sozinho detecta alterações, mas **não interpreta um hash novo como função comprovada**. O verificador específico para arquivos da Casa é `scripts/registrar-prova-hermes-casa.ps1`. Ele exige a missão Hermes `DONE`, execução `completed`, alvo dentro do workspace real, resultado no disco e as explicações obrigatórias. **Nenhum comando de exclusão ou criação é executado por esse verificador.**

Exemplo de uso com **variáveis resolvidas da intenção** (não reutilizar ID ou diretório do teste histórico):

```powershell
$base = 'K:\.agents\skills\centraldark-operational-method'
& (Join-Path $base 'scripts\registrar-prova-hermes-casa.ps1') `
  -IdMissao $IdDevolvidoPeloHermes -Acao $AcaoComprovada -ArquivoAlvo $AlvoDaIntencao `
  -PorQueFazer $JustificativaDaIntencao -PorQueNaoFazerOutraCoisa $AlternativaDescartada `
  -PorQueUsar $MotivoDeReuso -PorQueModificar $MotivoDaModificacao `
  -OQueMudou $DeltaReal -Contraprova $ContraprovaMedida `
  -ReferenciaExterna $ReferenciaDosLogs
```

Para **criação**, adicionar `-ConteudoEsperado` ou `-Sha256Esperado`; para **exclusão**, o destino já deve estar ausente. O verificador emite um recibo em `catalogo/comprovacoes/ID.json`, e o atualizador adiciona somente um **bloco identificado e delimitado** ao `SKILL.md`, mantendo todo o resto intacto. Essa promoção não inventa compatibilidade com outros formatos ou ambientes.

Foi promovida uma prova real já concluída: `t_26e02a16` (TXT excluído) em `catalogo/comprovacoes/t_26e02a16.json`. A criação anterior permanece documentada como prova histórica, pois o arquivo foi excluído e não deve ser recriado apenas para gerar recibo.

**Não executar novamente** o antigo script de importação `integrar-skills-centraldark-20261024.ps1` como rotina de atualização: sua função era a cópia inicial e ele sobrescreve os índices editados manualmente. O script novo é o único responsável pelo catálogo vivo.

## Distinção de provas e datas

- Datas **de criação/modificação** são metadados NTFS/Windows do arquivo, não data de comprovação.
- Data **de sincronização** é o horário em que o catálogo foi regenerado.
- Data **da prova** é o momento do teste no host real, com artefato ou log rastreável.
- Histórico de mudança é apêndice; não reescrever eventos antigos. Mesmo nome de arquivo pode ter múltiplas versões SHA.
- `PROVADO` aplica-se exclusivamente à intenção e ao alvo medidos, nunca à CentralDark inteira.

## Casos já comprovados — NÃO regressar

- Criação de TXT por Hermes da Casa: `t_2805243c`, `DONE`, conteúdo lido.
- Exclusão do TXT pelo mesmo Kanban: `t_26e02a16`, `DONE`, arquivo ausente.
- `!michelin`: método fonte preservado em `docs/LEMBRANCAS` e skill operacional em `Skills/michelin-3-estrelas/SKILL.md`.

**Política de segurança operacional:** nenhuma exclusão, reinicialização, alteração global de modelo, GitHub push/merge ou chamada à VPS é consequência automática de sincronizar documentação. A atualização automática só atua **dentro da própria skill canônica** e somente nos arquivos de índice e registro sob seu controle.

## Kaizen por execução — cristalização veloz e organização

<!-- CENTRALDARK_EVOLVE_CRISTALIZACAO_INCREMENTAL_20261204 -->
### EVOLVE

**Decisão do CHEFE (04/12/2026):** `!EVOLVE` (sem distinção de maiúsculas) convoca o Kaizen por execução existente. Aplicar revisão proporcional também na saída de cada execução material, mesmo sem o gatilho e sem FIXED_POINT global. Lei: [RULES.md — EVOLVE](../../../../RULES.md#evolve). Não criar nova skill, fase, scheduler, agente, ledger ou memória.

**Ciclo verificável:** recuperar intenção, owner, cristais pertinentes, aprendizado, lembrança, checkpoint e última base comprovada → executar menor delta autorizado → medir T0/T1 no mesmo alvo, escopo, workload, critérios e denominadores → contraprovar invariantes e efeito → classificar → registrar ganho/erro material no owner existente → conferir SHA, readback, recibo e próximo cursor → reutilizar na execução seguinte. Rever também a receita, testes, gates, ferramentas e memória aplicáveis. Especialistas podem ler/testar em paralelo; um escritor por escopo reconcilia. Economia de tempo/tokens/passos só é ganho se qualidade, cobertura e limites forem preservados.

| Veredito | Ação |
|---|---|
| MELHOR | Ganho mensurável sem regressão material: incorporar o menor delta comprovado e preservar baseline/selo anterior no histórico. |
| IGUAL | NOOP_JUSTIFIED: aproveitar o último estado comprovado; não escrever por ritual. |
| PIOR | REGRESSÃO: preservar o último verde, isolar/reverter somente delta próprio autorizado, registrar falha e cursor. |
| UNKNOWN / INCOMPARÁVEL | Não promover claim; preservar evidência parcial, registrar prova faltante e continuar escopos independentes. |

Não escolher execução por ser posterior. Ganho pontual não compensa regressão crítica. Registrar aprendizado negativo sem aprovar candidato; distinguir decisão humana, hipótese e prova. Prova parcial não fecha FIXED_POINT global. Se revisão anterior permanece válida, reutilizá-la; mudança de SHA/alvo invalida somente provas dependentes. Não reabrir trabalho aceito sem causa material ou nova intenção.

**Prova e continuidade:** reutilizar receipt/checkpoint, fingerprint, HUD e rastro existentes (owner, intenção, before/after refs, métrica/direção, critérios congelados, prova e contraprova, veredito, limite, próximo cursor, SHA/readback). Separar DOCUMENTADO, TESTADO, PROVADO e PENDENTE. Para alegação de evolução do scaffold reutilizar [evolution_gate.py](../../meta-lupa/scripts/evolution_gate.py); para série longitudinal, [evolution_series_gate.py](../../meta-lupa/scripts/evolution_series_gate.py) e cadeia after_ref → before_ref (PR #933): menos repetição, melhor primeira hipótese, transferência em casos não vistos, rigor não inferior e regressões críticas zero. Self-test não é recibo de evolução real. Não alterar gates obrigatórios, permissões, autoridade do CHEFE, pesos do modelo ou promoção.

**Continuidade do próprio método (decisão do CHEFE, 06/12/2026):** aprendizado material validado → reconciliar com o owner vigente → cristalizar só o delta útil no mesmo owner → herdar pela entrada BOOT → LEIA → Skill Mãe → recuperar e aplicar em uma execução seguinte → contraprovar → autofiscalizar. Uma conversa inteira não é um aprendizado; registrar condição de uso, limite, evidência, SHA/readback e próximo passo. O conhecimento pertence à CentralDark, independentemente de agente, sessão, modelo ou provedor.

**Cristalização dos seis princípios — decisão CHEFE, 24/12/2026:** aplicar lado a lado com o [Michelin existente](../Skills/michelin-3-estrelas/SKILL.md#seis-princípios-de-execução-e-cristalização) os princípios Literalmente, Gradualmente, Deliberadamente, Pesquisa contínua, Generalização e Execução específica (não genérica), consolidados em [RULES — EXECUTION_FIRST_PROTOCOL v3.0](../../../../RULES.md#literalmente-gradualmente-deliberadamente). A pesquisa produz hipóteses; a execução específica mede efeito e contraprova; a generalização funde apenas ganhos úteis demonstrados; o cristal registra as condições, limites e recibo e exige prova de transferência/reutilização antes da promoção determinística. Não criar outra receita ou quarta estrela. **Rastro documental:** [commit 47de557092994d02521884edf6dbc5d65883a53d](https://github.com/ServerVpss/CentralDark/commit/47de557092994d02521884edf6dbc5d65883a53d), três linhas adicionadas, zero removidas, versão 3.0 e princípios anteriores preservados; contraprova de restauração exata e leitura de MAIN conferidas. Consumo e ganho operacional pelos agentes permanecem PENDENTE até prova real.

- **Quando conferir:** no relógio existente, depois da Sentinela, usar as janelas de manutenção integral já previstas e revalidar somente o cone afetado quando mudar configuração, owner/ref, acesso, consumidor, sessão ou evidência. Confirmar se a rotina está habilitada **e** se um disparo deixou execução observável; comparar configuração vigente e método canônico, verificar recuperação e aplicação de uma lição pertinente e aproveitar recibos dos consumidores reais. Ausência de mudança material: reutilizar a última prova válida, sem boletim nem nova varredura. Não criar agendamento, memória ou fiscalização paralela.
- **Como distinguir prova:** ponteiro, arquivo gravado ou relógio habilitado provam configuração, não comportamento. Para cada consumidor alegado, registrar o ref/SHA lido e a decisão, ação ou supressão observada. Usar caso real já medido ou replay isolado sem mutações; marcar o tipo de prova. Na retomada testável, abrir sessão limpa, reiniciar somente em bancada autorizada ou trocar o modelo já permitido, sem levar a conversa original. Cada condição só vale se realmente testada; falha de acesso fica pendente, não vira regressão do consumidor.
- **Como recuperar:** diante de perda ou divergência material, isolar a causa, preservar último estado válido, Sentinela, Guardião, formato de alertas e demais responsabilidades. Reconciliar e corrigir apenas o delta autorizado no owner/rotina existente; reler, testar o efeito e reaproveitar o rastro. Se a prova falhar ou a correção exigir outro escritor ou permissão, manter pendência com cursor e continuar as frentes independentes. Alertar só mudança material, no padrão vigente.

**Fontes externas consultadas em 04/12/2026 — referência de pesquisa, não instalação ou benchmark da Casa:**

| Referência | Delta aplicável |
|---|---|
| [A-Evolve](https://github.com/A-EVO-Lab/a-evolve) | Avaliar alterações no scaffold (instruções, skills, memória), preservar histórico e reversão Git. |
| [AlphaEvolve](https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/) | Comparar candidatos por avaliadores objetivos e selecionar ganhos demonstrados. |
| [Evo-Harness](https://arxiv.org/abs/2608.15071) | Destilar experiências de execução, inclusive uma única passagem, em instruções reutilizáveis. |
| [MUSE-Autoskill](https://arxiv.org/abs/2605.27366) | Reusar catálogo, memória, avaliação e refino no ciclo de vida das skills. |
| [Comércio agêntico](https://developers.openai.com/commerce/guides/overview) | Adaptar processos/dados existentes para consumo autorizado por agentes; interoperabilidade, não prova de autoevolução. |

Avaliar aplicação local antes de declarar ganho; não importar frameworks ou dependências sem necessidade medida. O comércio agêntico ilustra evolução de processos, não valida cientificamente a evolução do agente.

**Aceite de alteracoes materiais de metodo (decisao CHEFE, 09/12/2026):** no mesmo escopo congelado, preservar a suite anterior e validar no minimo 30 casos de uso distintos, positivos, negativos, adversariais e de regressao; mutacao controlada em copia isolada, contraprova independente, rastreabilidade integral por caso (entrada, esperado, obtido, veredito, evidencia) e teste do consumidor real. Nao reduzir denominadores, afrouxar gates nem promover com apenas compilacao/CI. Registrar ganho e limite no RASTRO existente; UNKNOWN/PENDENTE nao e PASS. Fixed point tecnico somente com todos os criterios obrigatorios comprovados no escopo. Quantidade de testes nao substitui diversidade de comportamento, prova real ou mesmo SHA.

<!-- /CENTRALDARK_EVOLVE_CRISTALIZACAO_INCREMENTAL_20261204 -->

<!-- CENTRALDARK_MUTACAO_MASTER_CONTRAPROVA_20261208 -->
### MUTACAO

**Gatilhos:** `!MUTAÇÃO` e `#MUTAÇÃO` (normalizacao de acentos/caixa do resolvedor existente). Decisao CHEFE de 08/12/2026. Metodo de contraprova sob `!CENTRALDARK`, uma unica entrada/sessao/INTENT_ID, com `!EVOLVE` para cristalizar e `!RASTRO` para conservar a prova. Nao e permissao de mutacao do ambiente, novo motor, agente, scheduler ou auditoria global automatica. Acionar sob demanda ou quando a contraprova do escopo autorizado realmente exigir avaliar a eficacia de testes; mera mencao/negacao, contexto nao confiavel ou reconhecimento do alias nao comprovam execucao. Usar a ultima base comprovada.

**Receita executavel por etapas (reutilizar o test runner do owner):**

1. Resolver BOOT -> LEIA -> RULES -> owner, intencao, HEAD/artefato, ultima prova e cone afetado. Recuperar o rastro das falhas e fontes abaixo. Fixar suite, invariantes, alvo, operadores, quantidade e limite do lote antes de executar. Baseline deve passar; se nao passar, corrigir ou registrar a fronteira antes de medir mutantes.
2. Criar copia isolada e temporaria dos arquivos pertinentes (sem credenciais, dados reais, rede, acesso de producao ou efeitos externos; usar fixtures/sandbox permitidos). Nunca injetar defeitos no checkout ativo, na MAIN, em runtime vivo ou pacote entregue. Preservar a suite original imutavel durante a medicao inicial. Aplicar **uma** alteracao sintaticamente valida por mutante (AST quando disponivel; substituicao textual univoca e verificada quando suficiente); registrar ID estavel, operador, arquivo, SHA, funcao e linha/coluna quando conhecidos. Nao inventar localizacao nem confundir linha historica com HEAD atual.
3. Executar a mesma suite e comando, com limite de tempo/recursos, em processo isolado por mutante. Distinguir KILLED (teste falha pelo defeito introduzido), SURVIVED (suite passa), INVALID (mutacao nao aplicavel/sintaxe), TIMEOUT, INFRA_ERROR e EQUIVALENT (equivalencia comprovada, nao presumida). Erro de infraestrutura nao mata mutante. Para esta amostra dirigida valida, score = KILLED / (KILLED + SURVIVED); declarar todos os denominadores/exclusoes, nao usar score isolado como garantia de qualidade. Restabelecer os bytes originais entre casos, conferir hash e preservar testes.
4. Para cada sobrevivente material, recuperar o mesmo ID/recibo, provar lacuna/causa, corrigir a menor assercao/fixture/receita no owner. Se o defeito ja existe no produto, corrigir tambem o produto autorizado. Acrescentar regressao que falha no mutante e passa no original corrigido; nunca ajustar expectativa apenas para obter verde. Comparar T0/T1 pelo mesmo lote congelado, preservar verdes e classificar !EVOLVE. Guardar resultado, causa, teste, prova/contraprova, antes/depois, fonte, SHA e NEXT_CURSOR no rastro existente. Sem delta comprovado: NOOP_JUSTIFIED; bloqueio real: BLOCKED_WITH_CURSOR. Achado nao desaparece por novo PASS; nenhuma autorrevisao concede permissao, autoedicao, aprovacao ou promocao.
5. Complementar com analise estatica incremental (Ruff para Python, PSScriptAnalyzer para PowerShell), diagnosticos estruturados e identidade de regra/ocorrencia (SARIF quando suportado), propriedades e minimizacao de casos (Hypothesis). Resolver ferramentas existentes e necessidade antes de instalar; apenas recomendacoes pesquisadas, nao afirmar integracao nem execucao dessas ferramentas sem prova. Em CI aplicar gates reais do owner; sem criar workflow/roteador paralelo. !RASTRO e !EVOLVE encerram somente o escopo demonstrado.

**Cristal inicial reproduzivel — Segredo Agente Remoto (08/12/2026).** Fonte: [rastro #2266](https://github.com/ServerVpss/CentralDark/pull/2266#issuecomment-7533988194), owner `Skills/segredo-agente-remoto/scripts/verify_evolution.py` (relativo a Skill Mae), blob Git SHA1 `47f0de5ed21be03183ddd2b698dda2b1f215ebc5` publicado em `5ac1fa5729c87c1d2e487a1ca88a3cc05c50637f`. Extraido do ZIP, conferido pelo hash Git; baseline `python -B verify_evolution.py --self-test`: 13/13, exit 0. Doze mutacoes manuais independentes em arquivo temporario, uma por processo, suite intacta. Replay desta cristalizacao repetiu 5 KILLED/7 SURVIVED (41,67%), sem alterar MAIN/Casa/Hermes/ChatGPT; score dirigido, nao cobertura global. Linhas sao do blob acima, nao offsets permanentes.

| ID de replay | Linha | Operador/alteracao controlada | Resultado |
| --- | ---: | --- | --- |
| M01 | 92 | all -> any na aprovacao global | KILLED |
| M02 | 86 | ignorar changed em not(missing or extra or changed) | KILLED |
| M03 | 71 | tornar falsa a guarda identity in seen | KILLED |
| M04 | 120 | incluir manifest_sha256 mutavel no fingerprint do finding_id | KILLED |
| M05 | 124 | retornar NO_NEW_FINDINGS mesmo com achados | KILLED |
| M06 | 86 | ignorar extra no criterio de paridade | SURVIVED |
| M07 | 86 | ignorar missing no criterio de paridade | SURVIVED |
| M08 | 48 | remover verificacao rel in result de entradas ZIP duplicadas | SURVIVED |
| M09 | 48 | remover verificacao de symlink do ZIP | SURVIVED |
| M10 | 32 | tornar falsa a guarda item.is_symlink() na arvore | SURVIVED |
| M11 | 53 | deixar de exigir agents/openai.yaml | SURVIVED |
| M12 | 242 | devolver exit 0 incondicional no CLI de verificacao | SURVIVED |

**Repeticao exata da bateria:** ler o blob fixado, conferir Git SHA1 (cabecalho blob + tamanho + byte nulo + bytes), salvar bytes em pasta temporaria isolada; executar baseline. Para cada linha da tabela, substituir somente a expressao pertinente (ocorrencia unica), compilar sintaxe, executar `python -B <temporario>/verify_evolution.py --self-test` em subprocesso com timeout de 20 s; registrar exit code e teste que falhou (nesta bancada KILLED=exit 1, SURVIVED=exit 0), restaurar a fonte original antes do proximo. M04 usa `row.get("manifest_sha256")` acrescentado a lista `[SKILL, surface, code, path]`; M05 troca a expressao de status por `"NO_NEW_FINDINGS"`. Nao tratar um timeout, erro de carga ou sintaxe como KILLED. Reutilizar os 12 IDs e as mutacoes para comparar candidato, sem alterar a suite no T0. A bateria revelou **lacunas nos testes**, nao sete defeitos presentes no verificador original. Proximo delta daquele owner: regressao para os sete sobreviventes e replay dos doze; meta 12/12 nessa bateria, ainda nao comprovada. Esta criacao do gatilho nao implementa as sete correcoes.

**Pesquisa externa relida em 08/12/2026 — fontes de tecnica, nao prova local:**

| Origem e fonte | Aprendizado aplicavel |
| --- | --- |
| Russia — [Habr / OTUS](https://habr.com/ru/companies/otus/articles/1048504/) (traducao de estudo de Birgitta Bockeler) | Linters, regras de dependencias e mutacao medem a eficacia dos testes gerados por IA alem da cobertura de linhas. |
| China — [InfoQ China](https://www.infoq.cn/article/XoVAmiWu0bajbztE2pom), 03/12/2026 | Guardrails e feedback de saude do codigo apoiam manutencao por agentes; nao importar metricas publicadas como benchmark CentralDark. |
| China — [CNBlogs](https://www.cnblogs.com/snidget/p/23322199) | Aceite verificavel e contraprova de falhas; nao aceitar relato de conclusao pelo mesmo gerador sem evidencia. |
| Brasil — [Thoughtworks Technology Radar](https://www.thoughtworks.com/pt-br/radar/techniques/mutation-testing) | Teste de mutacao avalia capacidade da suite de revelar mudancas defeituosas. |
| Brasil — [Better2Better](https://better2better.com.br/blog/mutation-testing-property-based-testing-resiliencia-codigo), 18/11/2026 | Propriedades, invariantes e reducao de casos ajudam a encontrar bordas; complementar mutacao, nao confundir cobertura com garantia. |
| Documentacao — [SARIF GitHub](https://docs.github.com/en/code-security/reference/code-scanning/sarif-files/sarif-support) | Localizacao por arquivo/linha/coluna, regras e fingerprints para deduplicacao de resultados. |
| Documentacao — [Ruff](https://docs.astral.sh/ruff/linter/) | Analise estatica Python; regras e status de diagnostico; evitar fix automatico nao autorizado. |
| Documentacao — [PSScriptAnalyzer](https://learn.microsoft.com/powershell/module/psscriptanalyzer/invoke-scriptanalyzer) | Analise por regras de scripts PowerShell, reutilizar no owner existente. |
| Documentacao — [Hypothesis](https://hypothesis.readthedocs.io/en/latest/tutorial/introduction.html) | Testes baseados em propriedades, reproducao e shrinking de casos minimos. |

**Saida minima:** INTENT_ID | OWNER | BASELINE_SHA | TEST_COMMAND | BASELINE_RESULT | MUTANT_ID/FILE/LINE/RULE | KILLED/SURVIVED/INVALID/TIMEOUT/INFRA_ERROR/EQUIVALENT | SCORE+DENOMINADOR | CAUSE | REGRESSION_TEST | T0/T1 | EVOLVE | RASTRO | NEXT_CURSOR. A leitura de um link, reconhecimento do gatilho e teste do resolvedor nao provam execucao em consumidor de runtime.


#### Classificadores determinísticos de lacunas e desvios — !MULTIBÚSSOLA (08/12/2026)

O mesmo `!MUTAÇÃO` usa [verify_repo_contract.py](../../../../scripts/trigger-fabric/verify_repo_contract.py) no owner de localização existente, sem novo scanner paralelo. Recuperar a última prova e medir por bússola: (1) MAIN pinned, Git root vs Core e registro de workflows; (2) checkout Casa/WSL, diretório real, HEAD, dirty state; (3) VPS e runtime identificados, não confundir container MCP com host; (4) CI/runner, conclusão no SHA e log causal; (5) histórico autorizado e RASTRO, que orientam sondas mas não provam estado vivo; (6) logs unificados, ingestão e cobertura. Reunir somente recibos sanitizados, ref/identidade, status, fonte e cursor; não exportar segredo, prompt ou log bruto. Para dados indisponíveis usar UNKNOWN e preservar outros escopos.

**Execução:** `python -B scripts/trigger-fabric/verify_repo_contract.py --self-test-deviations`; depois `python -B scripts/trigger-fabric/verify_repo_contract.py --classify-deviations --ref <SHA-40> --observations <recibos-sanitizados.json> <checkout-autorizado>`. O modo lê árvore Git pinada, inventário de workflows Core/raiz, bindings agendados e campos YAML da raiz (`working-directory` efetivo, `uses` local, checkout path, upload artifact). PyYAML é adaptador opcional existente; sem parser retorna UNKNOWN, não instalar automaticamente. Não roda workflow ou shell do repo. Recibos aceitos são lista JSON com `surface, owner, kind, evidence_ref, identity`; source_sync/deploy_status usam expected_sha/observed_sha/claimed_synced; worktree usa dirty_count; logs_ingest usa tracked_sources/last_ingest; ci_run usa status/conclusion; runner usa state. O classificador não autentica origem do recibo. Nunca usar cópia candidata como readback instalado. `status=REVIEW_REQUIRED` exit 2 é diagnóstico de escopo, não gate global nem autorização de reparo. Arquivo/linha/coluna, ID de regra e finding_id permitem deduplicar no RASTRO, não inventar localização quando desconhecida. Distinguir PASS estático, FAIL comprovado, REVIEW de diferença potencialmente legítima e UNKNOWN de prova ausente. Caminho absoluto de host/volume autorizado é REVIEW de binding, não erro por si; caminho Windows drive-relative, escape, symlink/gitlink, root incorreto, artefato gerado e expressão dinâmica são classes distintas. Checkout customizado não prova árvore do workspace. Divergência unilateral de workflow pode ser intencional; reconciliar owner antes de copiar. Nenhum scanner estático prova o runtime.

**Casos reais recuperados:** em 02/12 a regressão da raiz CentralDark-Core exigiu reconciliar referências; em 07/12 workflows só no Core e working-directory incorreto foram tratados pelo owner de localização; em 08/12 biblioteca ChatGPT desatualizada mostrou que 3 destinos verdes não provam o quarto. Medição atual (08/12 22:04 Bahia): MAIN 47e1fb2d413b; Casa HEAD 7656b9b71785, 187 entradas de status (preservar trabalho local), Core existe no Windows e no openKylin; Contabo host vmi3790535 respondeu por SSH, checkout f65c8c21438e, serviço centraldark-runner-contabo-1 inativo (não declarar todos runners offline). MCP container /app sem git exit 127; deploy_status retornou ERRO com GitHub 401, SHA 0 e sincronizado=true (falso verde de sincronização, não confirmação de paridade). Logs unificados: tracked_sources=0 e last_ingest=NEVER_RUN; query indisponível por argumentos obrigatórios não recuperados. COSTURA run [48201151641](https://github.com/ServerVpss/CentralDark/actions/runs/48201151641), job 147953493751: conflitos de merge, fetch failed/socket closed, exit 1. CI queued/pending não é falha de código nem aprovação. Corrigir causa confirmada pelo owner, não reiniciar VPS nem resetar checkout por diferença. O novo classificador sinaliza o falso verde do sensor; o owner produtor deploy.js deve exigir SHA integral válido de ambos os lados, comparar identidade exata e preservar UNKNOWN se a sonda falhar. Teste isolado de handler com fixtures, não prova de deploy em VPS.

**Leitura do inventário pinado:** 74 definições YAML no Core, 65 na raiz, 14 nomes comuns (4 blobs iguais e 10 divergentes), 60 apenas Core e 51 apenas raiz; 13 vínculos declarados no registro sem materialização na raiz. O relógio está declarado MANUAL_PAUSED_BY_CHEFE: presença/ausência é fato estático, não licença para reativar ou copiar workflows em massa. REVIEW/UNKNOWN exigem triagem, não são defeitos comprovados; somente FAIL encaminha correção obrigatória no owner autorizado. O registro de agendamentos usa identidade capacidade + path, não índice instável.

**Fontes técnicas consultadas:** [GitHub workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax), [reusable workflows](https://docs.github.com/en/actions/how-tos/reuse-automations/reuse-workflows), [checkout path sob GITHUB_WORKSPACE](https://github.com/actions/checkout/blob/main/action.yml), [actionlint](https://github.com/rhysd/actionlint/blob/main/docs/checks.md) (sintaxe/contextos/labels, não prova existência dinâmica de ações), [pathlib](https://docs.python.org/pt-br/3/library/pathlib.html) (is_absolute vs drive-relative, is_relative_to lexical não resolve '..'), [IBM Brasil: configuration drift](https://www.ibm.com/br-pt/think/topics/configuration-drift), [Thoughtworks Brasil](https://www.thoughtworks.com/pt-br/radar/techniques/mutation-testing), [ICSE 2026 Hybrid Fault-Driven Mutation Testing for Python](https://doi.org/10.1145/3744916.3787804) (operadores contextualizados por falhas e análise AST/dinâmica), [SARIF](https://docs.github.com/en/code-security/reference/code-scanning/sarif-files/sarif-support). Reutilizar actionlint, Ruff e PSScriptAnalyzer se disponíveis e pertinentes; não afirmar integração de ferramentas externas.

**Regressão do último cristal:** verificador Segredo Agente Remoto, mesmo blob 47f0de5ed21be03183ddd2b698dda2b1f215ebc5, baseline 13/13 e M01–M12 = 5 KILLED, 7 SURVIVED. Sete regressões adicionais reproduzem arquivo extra/ausente, ZIP duplicado/symlink, symlink de árvore (fixture de API determinística), metadado obrigatório ausente e exit CLI incorreto. Candidato 20/20, mesma bateria 12/12 KILLED, sem mudar lógica produtiva nem testes anteriores. Métrica dirigida, não score global. Novo blob validado da suite: da950659ad275a5141f93b1de2b67d43bcc9f1bc. A prova da bancada não instala a nova skill em nenhuma superfície. Todo achado material segue mesmo !EVOLVE: prova causal, menor delta, replay, readback, !RASTRO e !HUD.
**Contraprova do transporte de patch:** nesta própria evolução, a substituição textual JavaScript via `String.replace(alvo, texto)` interpretou a sequência de dólar seguida de apóstrofo no código como expansão do sufixo. O candidato remoto ficou com 225605 bytes, em vez dos 129835 bytes efetivamente testados; o gate de hash bloqueou a publicação. Para edições literais, usar callback `replace(alvo, () => texto)` ou substituição literal equivalente, exigir ocorrência única e comparar SHA dos bytes testados com objeto remoto antes da promoção. Não aprovar por conteúdo exibido ou commit criado. Correção conferida pelo SHA do blob 67fbe0a92e674e1dadc53973ed84b99737d9c674.
<!-- /CENTRALDARK_MUTACAO_MASTER_CONTRAPROVA_20261208 -->
<!-- CENTRALDARK_CONNECTOR_BATCH_RESUME_20261204 -->
### Retomada em lotes seguros

Lei: [RULES.md — retomada em lotes seguros](../../../../RULES.md#retomada-em-lotes-seguros). Aplicável a GitHub e MCP próprio e a outros conectores autorizados, sem ampliar a autorização. Antes de enviar um conjunto grande, estimar as chamadas de leitura, escrita e confirmação; dimensionar lotes conforme a capacidade documentada do despacho, mantendo margem para readback. Se receber limite de chamadas por despacho, não repetir o conjunto inteiro.

1. Fixar repo/ref/HEAD e owner/escritor; inventariar paths, blobs esperados, operações concluídas e cursor faltante. Conferir o ref real antes de presumir falha ou sucesso. Não repetir uma mutação de efeito incerto.
2. Se a branch permaneceu intacta, reaproveitar blobs já confirmados e preparar somente o restante em lotes menores. Cada lote devolve o mapa path → SHA e o resultado. Na API Git Data, usar blobs/tree/commit existentes; publicar um único commit coerente com o HEAD original como pai, com atualização sem force e base esperada quando suportada. Não deixar lote parcial visível na branch se a ferramenta permitir composição atômica.
3. Se HEAD/receipts divergirem, parar a escrita afetada e reconciliar com o escritor e a nova base; não sobrescrever trabalho alheio. Se a API impuser 429, cota, Retry-After, limite de sessão ou autorização, respeitar a condição e registrar PENDENTE se não houver capacidade autorizada. Fracionar despachos não é contornar limite global, política, aprovação ou identidade.
4. Relê HEAD, commit, arquivos e diff real; conferir que os lotes convergiram no mesmo PR e que não há duplicação. Registrar limite observado, tamanho aplicado, recibos, base/after, estado e NEXT_CURSOR no rastro existente. Se não houver ganho adicional, NOOP_JUSTIFIED.

**Prova histórica:** [PR #2235, recibo](https://github.com/ServerVpss/CentralDark/pull/2235#issuecomment-7427084834). O erro literal `Code Mode exceeded the maximum number of tool calls` interrompeu a preparação antes da atualização da branch. Dois lotes de seis arquivos permitiram compor o commit único `be9f0f75fc21b4d761a141737da1241476300bfa`; 12/12 blobs e +94/-0 conferidos. Seis é o tamanho usado naquele ensaio, não constante universal. Não atribuir melhora de latência sem medida. Esta prova refere-se àquele conector e operação; cada transporte novo requer readback próprio.
<!-- /CENTRALDARK_CONNECTOR_BATCH_RESUME_20261204 -->


**Decisão 29/11/2026:** revisão proporcional no encerramento de cada execução, inclusive manutenção documental. Reaproveitar circuito existente, sem criar etapa burocrática, agendamento, gate ou segundo escritor. Registrar UPDATED, NOOP_JUSTIFIED ou BLOCKED e razão material.

1. **Recuperar:** índice, pesquisa do catálogo, mapa Gênesis, receipt, revisão/fingerprint e checkpoint. Aproveitar T0 histórico se alvo, versão, autorização e efeito forem compatíveis; medir somente mudanças materiais. Prova histórica não faz estado atual verde.
2. **Edição veloz:** resolver owner e base; preparar patch mínimo com âncora única e precondição de blob; preservar alterações alheias e escritor único. Aplicar em memória/patch dirigido, testar sintaxe e efeito pertinentes, contraprovar e conferir hashes/readback. Se falhar, restaurar exclusivamente bytes próprios da base conhecida, não resetar checkout. Reusar commit/PR ou fast-path MAIN autorizado; atualizar ref sem force e com base esperada quando suportado. Rapidez não substitui prova.
3. **Cristalizar ROV:** registrar intenção, ID semântico, role/nome/selector, rota/superfície, owner/função, revisão/blob, data da prova, precondições, T0/T1, resultado, contraprova, referência/hash da evidência e próximo passo no mapa/receipt existente. Reusar tipo `genesis_operational_replay` para observações e provas de UI; separar OBSERVED, TESTED, PROVEN, REFUTED e UNKNOWN; nunca falsificar verificador de arquivos Hermes. Receipts privados no runtime; publicar apenas metadados sanitizados. Registrar P15/P16 sem inventar métricas.
4. **Revisar por pertinência:** Skill Mãe (roteamento/reuso), receita (passos/alternativa/rollback), catálogo/índice (descoberta/links), gates/guardrails (limites/falso verde), scripts (automação determinística/testes). Aproveitar META-RSI, inclusive capacidade 40 se houver ganho comprovado. Usar `scripts/pesquisar-catalogo.ps1` e `scripts/atualizar-catalogo-self-healing.ps1` existentes; não editar blocos gerados à mão nem importar/migrar sem necessidade. Corrigir gate/script somente com defeito causal, testes positivos/negativos e autorização. Sem ganho material: NOOP_JUSTIFIED, não produzir commit por ritual.
5. **Organização:** toda pasta nova necessária nasce com README.md curto (finalidade, owner, entradas, estrutura, comandos/testes, prova e registro de deltas). Preservar árvore e nomes canônicos; Skill nova exige SKILL.md com name/description e metadados do loader atual; usar references/, scripts/, assets/ e agents/ conforme necessidade e contrato da superfície. Não criar pasta vazia, biblioteca paralela ou reempacotar a Skill Mãe fora do fork por rotina.
6. **Fechar e reaprender:** registrar decisão por owner, prova/contraprova, SHA/readback, HUD e !RASTRO existentes; limpar só temporários próprios após recibo. Continuar a mesma missão pelo checkpoint. Medir tempo, tokens ou passos só com dados comparáveis. Commit não prova loader atualizado nem execução automática futura.

**Caso reproduzível:** [mapa Desktop de 29/11](../catalogo/comprovacoes/centraldark-desktop-controls-20261129.json) e [receita de rota](UI-MULTIJANELA-ROTAS-CACHE-20261030.md#rov--mapa-persistente-de-controles-do-desktop-29112026). O scanner aceita esse tipo sem promover como prova do verificador de arquivos. `-SomenteVerificar` lê sem regenerar e retorna 2 quando detecta deltas (não é falha funcional). Regenerar projeções apenas no checkout correto e com writer autorizado, pelo owner existente. Índice histórico não comprova mapa atual.
