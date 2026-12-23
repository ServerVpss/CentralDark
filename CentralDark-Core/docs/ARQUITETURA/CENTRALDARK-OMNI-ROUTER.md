# CentralDark — OmniRoute oficial integrado ao Hermes

Status: `INSTALACAO_COMPROVADA_INTEGRACAO_DE_INFERENCIA_PENDENTE`
Owner de arquitetura: este documento.
Intenção: SEGREDO/CHEFE — 2026-12-23.
PR de aposentadoria do roteador próprio: [#2319](https://github.com/ServerVpss/CentralDark/pull/2319).

## Decisão atual

O antigo CentralDark Omni Router e os cinco módulos legados de roteamento foram aposentados por decisão do CHEFE. Este documento conserva o nome e o caminho canônicos, mas descreve somente a arquitetura vigente. O histórico anterior permanece no Git; não é receita de instalação ou recuperação.

**Hermes é o motor. OmniRoute oficial é a camada auxiliar de inferência, seleção de modelos, custo e cotas.** Não criar outro Gateway, proxy, motor ou barramento.

Hermes permanece fora do catálogo de modelos de inferência: não é um provider/engine do catálogo do OmniRoute. Composio fornece ferramentas e aplicativos sob demanda, MCP Core administra a CentralDark, OpenCode executa programação e Obsidian permanece integração futura de conhecimento.

## Fonte e instalação existentes

- Upstream oficial: [cheaper-inference/OmniRoute v3.8.55](https://github.com/cheaper-inference/OmniRoute/tree/07315b10ac3293c54187b125a8041b097937bd19).
- Commit upstream instalado: `07315b10ac3293c54187b125a8041b097937bd19`.
- Serviço existente: EasyPanel Compose `centraldark/omniroute` na Contabo, com Redis privado e dados persistentes.
- Administração: https://omni.centralldark.com — HTTPS e autenticação pelo túnel e proxy existentes.
- Owner de implantação: [infra/easypanel/omniroute/README.md](../../infra/easypanel/omniroute/README.md). Usar a receita, Compose e manutenção nativos desse mesmo owner; não duplicar instalação.
- Provas registradas: [receipt.json](https://github.com/ServerVpss/CentralDark/blob/d2000a545554b032cb5cb79db681c8833dcaaab9/CentralDark-Core/infra/easypanel/omniroute/receipt.json) e [verification.json](https://github.com/ServerVpss/CentralDark/blob/d2000a545554b032cb5cb79db681c8833dcaaab9/CentralDark-Core/infra/easypanel/omniroute/verification.json).

## Método atual

```text
CentralDark OS
  → Hermes (intenção, contexto, memória, coordenação e execução)
      → OmniRoute oficial (API privada de inferência)
          → modelos e provedores autorizados
      → Composio (ferramentas sob demanda)
      → MCP Core (administração CentralDark)
      → OpenCode (programação)
```

API de inferência existente: `http://centraldark-omniroute:20128/v1`.

MCP administrativo nativo do OmniRoute, previsto para integração privada: `http://centraldark-omniroute:20128/api/mcp/stream`. A rota administrativa tem permissões e credenciais distintas das de inferência; não a publicar na internet nem ativar novos túneis.

O Hermes mantém o contexto e o controle da missão. O OmniRoute fornece catálogo, cotas, custos, latência e seleção de modelos conforme as capacidades efetivamente habilitadas. Usar combinações e fallback somente entre provedores autorizados, sem trocar silenciosamente o modelo escolhido pelo CHEFE.

Reutilizar os owners de telemetria e RASTRO atuais. A [skill existente de fechamento de lacunas](../../.agents/skills/engine-gap-closure/SKILL.md) aplica-se somente às capacidades que permanecem ativas; não reinstala nem exige o roteador aposentado.

## Estado da integração

| Capacidade | Estado registrado |
| --- | --- |
| OmniRoute e Redis na Contabo | Instalação saudável no recibo de 23/12 |
| HTTPS administrativo | Comprovado no recibo |
| Transporte Hermes → OmniRoute | Health 200; catálogo sem chave 401, no recibo |
| Inferência com provedor autorizado | Pendente de prova |
| MCP administrativo privado | Pendente de habilitação e prova |
| Catálogo, custo, cotas e telemetria no Hermes | Pendente de integração e medição |

Esses estados descrevem a última instalação registrada, não uma nova medição de runtime. A configuração original do Hermes permanece preservada. Não confundir health, autenticação ou documentação com inferência comprovada.

A sequência futura de integração está no [plano comercial canônico, item 62 H.2](../PENDENCIAS.md#centraldark_antecipar_omniroute_api_mcp_20261223). Não executar a integração futura nem ativar provedores por efeito desta atualização documental.

## Limites

- Uma arquitetura ativa, sem gateway adicional.
- Credenciais exclusivas e menor privilégio.
- Sem portas públicas adicionais, sem MCP administrativo público.
- Sem Quick Tunnel, Tailscale Funnel ou ngrok.
- Sem ressurreição dos módulos aposentados.
- Preservar os controles gerais de segurança, o histórico e a distinção entre intenção e efeito comprovado.

#OBSERVACOES#: owner=CentralDark-Core/docs/ARQUITETURA/CENTRALDARK-OMNI-ROUTER.md; data=2026-12-23; doc_ref=infra/easypanel/omniroute/README.md e docs/PENDENCIAS.md item 62 H.2; escopo=substituição do método legado pela arquitetura oficial OmniRoute + Hermes; efeito=retirada da obrigação de manter o roteador próprio; teste=readback da branch e verificação de escopo; recibo=PR #2319; inferência e MCP administrativo=PENDENTE.
