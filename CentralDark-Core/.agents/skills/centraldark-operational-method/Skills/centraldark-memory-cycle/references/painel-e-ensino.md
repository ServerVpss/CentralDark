# Painel de Decisão Interativo e transferência de aprendizado

## Padrão aprovado pelo CHEFE

Usar na própria conversa quando houver várias decisões relevantes, especialmente arquitetura, planejamento e autorização de mudanças. Objetivo: menos digitação e ambiguidades, mais controle humano. Reutilizar controles nativos da interface quando disponíveis; não fingir botões em superfície que não os suporta.

1. Cartões separam decisões de verdade; mostrar escopo, opções e efeito prático.
2. Escolha exclusiva para alternativas incompatíveis; seleção múltipla quando escolhas forem combináveis. Não misturar alternativas equivalentes.
3. Mostrar recomendação com motivo, custo/risco material e resumo das escolhas. Não predefinir autorização sensível; escolher valor no formulário não é confirmar.
4. Botão explícito **Confirmar decisões** que envia as escolhas reais ao agente. Incluir escopo e não escopo no envio. Não executar apenas por abrir, visualizar, editar ou selecionar.
5. Após confirmação, validar intenção e estado atual, respeitar limites de autorização, usar owner existente, executar e conferir. Nova escolha material exige nova decisão; mesma autorização válida não deve ser solicitada outra vez.

Para uma pergunta simples ou uma decisão única, perguntar diretamente; se controles visuais não estiverem disponíveis, oferecer alternativas em texto. Não criar processo separado para obter aprovação quando já houve ordem clara. Para a CentralDark, usar GRILL-ME em materialmente ambíguo, e META-GRILL para verificar critérios, premissas, dono, efeito e contraprova, sem encenar raciocínio privado.

## Exemplo real de aplicação

O CHEFE escolheu "Casca visual e textos apresentados" e "Motor: preservar integralmente". A regra significa personalizar logotipo, cores, nomes exibidos, títulos, mensagens, rótulos e traduções, sem mudar APIs, protocolos, integração, lógica, dados, identificadores técnicos, pacotes, nomes de serviços ou compatibilidade por branding. Mudança funcional exige missão e autorização próprias. Reutilizar o [Design System canônico](https://github.com/ServerVpss/CentralDark/blob/main/CentralDark-Core/docs/CONSCIENCIA/ARQUITETURA/DESIGN-SISTEMA.md#centraldark-casca-visual-motor-preservado); exemplo não autoriza escrita nova. Não prometer conflito zero. A confirmação já dada permanece válida no seu escopo.

## Exemplos de uso

- "Relembra minha memória do Painel de Decisão CentralDark." → recuperar seletivamente a regra e aplicar quando houver decisão relevante; não perguntar novamente se a informação estiver disponível.
- "Salva: em trabalhos de marca, só altere apresentação e textos." → resolver se é preferência pessoal, decisão canônica ou ambos explicitamente autorizados; deduplicar e registrar na rota correta.
- "Faça Memory Review da missão." → leitura e comparação de evidências; não corrigir nem excluir registros sem escopo/autoridade.
- "Rode Dream Review." → confirmar se há mecanismo disponível/autorizado e estado real; não criar outro scheduler; relatar execução ou fronteira, sem inventar resultado.
- "Esqueça essa informação." → respeitar exclusão/privacidade; não preservar conteúdo na skill nem em recibos; orientar controles reais quando a remoção depende do usuário.

## Ensinar outro agente

Transferir a regra pelo owner e canal autorizado, sem copiar todo histórico. Pedir ao agente para explicar e demonstrar em caso novo:

- Qual é o destino certo para preferência pessoal versus contrato global de arquitetura?
- Como distingue fonte histórica de estado vivo, registro de readback, Dreaming de execução agendada?
- Como mantém conhecimento válido quando uma preferência muda, e como trata um pedido explícito de esquecimento?
- Como verifica uma resposta de outra sessão sem assumir memória comum?

Aceite: resolver uma consulta sem repetir a informação ao agente, produzir fonte e escopo; registrar somente se autorizado, reler e comparar; demonstrar uma contraprova de conteúdo ausente ou divergente; declarar bloqueios reais. ACK, texto bonito e concordância entre agentes não provam consumo. Reusar a metodologia pedagógica vigente e verificador, sem criar outro orquestrador ou ensino paralelo.
