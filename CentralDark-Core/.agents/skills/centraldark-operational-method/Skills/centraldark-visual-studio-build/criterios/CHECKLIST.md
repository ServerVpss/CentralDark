# Checklist integral de conformidade

Total: 49 critérios. Estado inicial: não marcado; evidência anterior só conta após reconciliação com a entrega atual. Marcar `[x]` apenas após prova identificável. O estado de execução e o comprovante ficam no próprio registro do critério. N/A exige motivo, escopo e decisão verificável; nunca converter FAIL/UNKNOWN em N/A.

## Arquitetura e preservação

- [ ] A01 — Preservar 100% da arquitetura original no escopo autorizado.
- [ ] A02 — Impedir arquitetura paralela: uma Skill, um owner, um writer por escopo.
- [ ] A03 — Preservar as seis receitas anteriores e funcionalidades comprovadas.
- [ ] A04 — Reutilizar owners, ferramentas, processos e builders nativos existentes.
- [ ] A05 — Comprovar ausência de regressões nos testes aplicáveis; nunca alterar expectativas para obter aprovação.

## Executores nativos

- [ ] B01 — Mapear todos os perfis reais do Windows Terminal, inclusive Ubuntu e registros openKylin repetidos; reconciliar por GUID.
- [ ] B02 — Resolver caminhos exatos, GUIDs, versões, comandos, funcionalidades e disponibilidade.
- [ ] B03 — Implementar seleção automática do executor adequado à linguagem, alvo, projeto e ambiente.
- [ ] B04 — Validar Developer PowerShell e Developer CMD com toolchain no mesmo processo do build.
- [ ] B05 — Validar Windows PowerShell, CMD, PowerShell moderno/7, Git Bash, WSL, Azure Cloud Shell e perfil Claude Code conforme autorização e capacidade.
- [ ] B06 — Impedir builds concorrentes sobre os mesmos outputs; recuperar PID, checkout, revisão e log antes de executar.

## Pesquisa e diagnóstico

- [ ] C01 — Pesquisar repositórios CentralDark e owners canônicos vigentes.
- [ ] C02 — Recuperar incidentes, casos de uso e soluções anteriores comprovadas.
- [ ] C03 — Identificar causas reais, erros exatos e recorrência quando houver denominador verificável.
- [ ] C04 — Usar Busca na Web para consultar documentação oficial, issues upstream e versões pertinentes; citar fonte.
- [ ] C05 — Registrar antirreceitas; evitar termos genéricos e não repetir diagnósticos válidos.
- [ ] C06 — Aplicar !EVOLVE em cada melhoria material: baseline, menor delta, medição, contraprova e readback.

## Capacidades Developer

- [ ] D01 — Localizar funções e referências com caminho, linha, assinatura e consumidores.
- [ ] D02 — Diagnosticar erros de compilação com primeiro erro causal, pacote, versão e exit code.
- [ ] D03 — Depurar falhas de runtime no owner existente, sem tocar processos alheios ou PROD.
- [ ] D04 — Executar testes automatizados nativos e preservar seus limites e expectativas.
- [ ] D05 — Compilar aplicações Desktop Windows na Casa com builder nativo e MSVC quando exigido.
- [ ] D06 — Compilar frontend, backend e aplicações Electron sem confundir build Linux com artefato Windows.
- [ ] D07 — Validar C/C++, C#/.NET, WinUI, Code-OSS/node-gyp, TypeScript/React, Python/Hermes, Rust/Tauri, Docker/Compose e CI conforme o escopo.
- [ ] D08 — Integrar logs reais, porcentagens com denominador e andamento no Mini TUI nativo existente.

## Testes, equivalência e cristalização

- [ ] E01 — Executar testes mínimos, funcionais e reproduzíveis para cada receita aplicável.
- [ ] E02 — Comprovar equivalência funcional das rotas aplicáveis, incluindo resultado e efeitos, sem pressupor equivalência entre shells.
- [ ] E03 — Executar contraprovas de regressão no mesmo candidato e preservar último verde.
- [ ] E04 — Registrar comandos, versões, alvo, revisão, exit codes, duração, hashes e evidências verificáveis.
- [ ] E05 — Cristalizar receitas aprovadas, resultados, erros e correções dentro da própria Skill, sem segredos.
- [ ] E06 — Validar referências, metadados, scripts e índice internos; testar scripts realmente executáveis.
- [ ] E07 — Comprovar funcionamento na Casa por execução e readback reais.
- [ ] E08 — Comprovar funcionamento no ChatGPT por instalação e invocação efetiva, quando autorizado; documentação não prova consumo.

## Organização e aceite final

- [ ] F01 — Criar índice interno funcional e organizar referências por especialidade e caso de uso.
- [ ] F02 — Preservar identidade, metadados, nome e ícone original.
- [ ] F03 — Validar 100% dos critérios aplicáveis com provas; registrar justificativa de N/A, sem excluir falhas.
- [ ] F04 — Resolver pendências críticas, sem manipular testes ou inventar evidências.
- [ ] F05 — Comprovar FIXED_POINT conforme owner e régua Michelin vigentes.
- [ ] F06 — Manter empacotamento suspenso até autorização expressa do CHEFE.

## Método operacional

- [ ] G01 — Aplicar !MICHELIN conforme AGENTS.md e verificador canônico; não autocertificar três estrelas.
- [ ] G02 — Aplicar !KIMETSU na execução do menor delta útil e na contraprova.
- [ ] G03 — Aplicar !SELF-CORRECTION ao identificar divergência, falha ou diagnóstico inválido.
- [ ] G04 — Não reiniciar a missão: preservar intenção, GOAL, checkpoint, rastro e próximo cursor.
- [ ] G05 — Não aguardar autorização redundante para operações já autorizadas; preservar limites obrigatórios.
- [ ] G06 — Nunca inventar leitura, execução, teste, commit, deploy ou entrega.
- [ ] G07 — FIXED_POINT PENDENTE = CONTINUAR pelo menor delta autorizado nos turnos disponíveis; registrar fronteira real.

- [ ] G08 — Revisar os quatro documentos e receitas afetadas em cada uso real; atualizar com prova ou registrar NOOP_JUSTIFIED/BLOCKED no rastro existente.
- [ ] G09 — Reconciliar melhorias comprovadas com o owner da Skill Mae e indice; validar caminhos relativos e raiz Git resolvida.
- [ ] G10 — Confirmar sincronizacao de checkout, MAIN e consumidor quando aplicavel; nao presumir atualizacao de pacote instalado.

## Registro de prova por critério

`ID | estado (PASS/FAIL/PENDING/NOT_RUN/N/A) | ambiente | owner | revisão | comando | exit | evidência/hash | contraprova | próximo cursor`

Não marcar aprovação geral por quantidade de arquivos escritos, instalação de dependências ou HTTP 200 isolado. O denominador é o conjunto de critérios aplicáveis, com N/A justificado e registrado separadamente. A autorização de empacotamento e a instalação no ChatGPT são fronteiras distintas.
