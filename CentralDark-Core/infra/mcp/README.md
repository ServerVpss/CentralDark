# MCP — infraestrutura semântica

Este setor contém o núcleo semântico existente, não um segundo servidor MCP produtivo.

- [SEMANTIC-CORE.md](SEMANTIC-CORE.md): contrato detalhado e proveniência.
- [semantic_index.py](semantic_index.py): índice de recuperação existente.
- [semantic_core.py](semantic_core.py) e [semantic_bridge.py](semantic_bridge.py): núcleo lexical e ponte.
- [download_semantic_model.py](download_semantic_model.py), [benchmark_semantic_core.py](benchmark_semantic_core.py) e [requirements.txt](requirements.txt): artefatos, benchmark e dependências.
- [test_semantic_contracts.py](tests/test_semantic_contracts.py) e [test_semantic_core.py](tests/test_semantic_core.py): testes existentes.
- [MCP HTTP](../api/mcp/README.md) e [EasyPanel](../easypanel/README.md): contrato HTTP e mapa do serviço produtivo.

Estado: o contrato semântico registra CANDIDATE_NOT_DEPLOYED; não houve instalação, download de modelo ou teste de runtime nesta atualização.

Após alteração material, atualizar o contrato correspondente, registrar revisão, teste, evidência e próximo cursor aqui sem duplicar a implementação.

[Índice de infraestrutura](../README.md).
