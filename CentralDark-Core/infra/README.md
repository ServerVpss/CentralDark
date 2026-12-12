# Infraestrutura CentralDark

Índice de infraestrutura como código. O código funcional continua em seus owners existentes; este diretório não cria outro backend, proxy ou executor.

## Ambientes

- Casa/Forja: desenvolvimento e teste.
- GitHub `main`: fonte canônica.
- Contabo: checkout de promoção em `/srv/centraldark/source`.
- EasyPanel: gerenciamento da produção; o checkout não é o diretório de um contêiner.

## Árvore

| Owner | Responsabilidade |
| --- | --- |
| [api/](api/README.md) | Índice setorial de contratos HTTP e referências aos owners |
| [easypanel/](easypanel/README.md) | Receitas da Contabo: Traefik, MCP e política de rede |
| [caddy/](caddy/README.md) | Receitas históricas Caddy; não instalar na Contabo para substituir Traefik |
| [fail2ban/](fail2ban/README.md) | Configurações existentes |
| [guardiao/](guardiao/README.md) | Observação e classificação |
| [host-audit/](host-audit/README.md) | Auditoria read-only |
| [hub-migrations/](hub-migrations/README.md) | Migrations existentes |
| [mcp/](mcp/README.md) | Núcleo semântico existente, não um segundo servidor MCP |
| [notify/](notify/README.md) | Notificações |
| [systemd/](systemd/README.md) | Unidades de serviços existentes |

`.vscode/` é metadado técnico, não um setor de infraestrutura. Preservar os endereços existentes; dez categorias materiais, sem renomeações cosméticas.

O contrato público permanece em [API-CENTRALDARK.md](../docs/DOMINIOS/API-CENTRALDARK.md). A árvore de URLs não equivale à árvore física. Publicação de arquivo não autoriza implantação. Segredos, estado persistente, certificados/chaves privadas e configurações geradas pelo painel não devem ser copiados para o Git.

Registro: 2026-11-29 UTC; checkout observado `c32d9b50c65cb2611e61a504e0be35133018f653`. Ver provas e limites em [easypanel/](easypanel/README.md).
