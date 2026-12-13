# Hub migrations — infraestrutura

Owner das migrations SQL existentes destinadas ao HUB. Não é outro banco ou mecanismo de migração.

| Arquivo | Responsabilidade declarada |
| --- | --- |
| [2026-07-09_apikeys_audit.sql](2026-07-09_apikeys_audit.sql) | Chaves de API, auditoria e views MCP sanitizadas |
| [pivete_consciencia_migration.sql](pivete_consciencia_migration.sql) | Persistência da consciência no schema hub |

Consultar o [contrato de API](../../docs/DOMINIOS/API-CENTRALDARK.md) conforme o escopo. Confirmar o destino no owner de implantação existente; não executar no banco Lovable por conveniência nem assumir que a presença do SQL prova aplicação.

Estado: migrations versionadas; schema efetivo, aplicação e compatibilidade de runtime não aferidos nesta atualização documental.

Após alteração material, registrar destino, revisão, validação, resultado, evidência e próximo cursor, sem credenciais ou dados de banco.

[Índice de infraestrutura](../README.md).
