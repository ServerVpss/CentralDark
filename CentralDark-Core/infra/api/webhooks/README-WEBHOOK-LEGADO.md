# Webhook e deploy

Owner: [github-deploy-webhook.js](../../../apps/modulos/mcp/src/github-deploy-webhook.js), [auto-sync-main.sh](../../../scripts/vps/auto-sync-main.sh), [deploy-job.sh](../../../scripts/webhook/deploy-job.sh). Contrato histórico: [consolidação setorial](../../../docs/ARQUITETURA/API-CONSOLIDACAO-GATEWAY-HUB-WEBHOOK-20261023.md).

`POST /webhook` e `GET /deploy/health` existem no receptor MCP. A saúde local foi medida com assinatura ausente; o domínio público devolveu 418 para a saúde do deploy. Não ativar um segundo webhook, não confundir evento recebido com aprovação e não promover uma revisão sem verificar o SHA autorizado. Reconciliar o owner existente com o checkout Contabo e o EasyPanel.
