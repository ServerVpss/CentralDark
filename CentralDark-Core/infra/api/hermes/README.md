# Hermes

Owner do motor: [receita de build Docker](../../../../Dockerfile) e [gateway nativo](../../../../gateway/). A integração declarada `POST /integrations/hermes/events` pertence ao [servidor MCP](../../../apps/modulos/mcp/src/index.js), não implica rota pública no domínio oficial. Motor e esteira têm responsabilidades distintas. O [inventário EasyPanel](../../easypanel/README.md) registra o motor ativo e a lacuna de proveniência. Não publicar listeners internos nem criar um motor concorrente.
