export const integrationRecipe = Object.freeze([
  {name: 'panel-edge', runtime: 'centraldark-panel-edge', owner: '/etc/centraldark/panel-edge/proxy.mjs', dependsOn: [], validate: 'node --check /etc/centraldark/panel-edge/proxy.mjs && docker inspect --format "{{.State.Status}}" centraldark-panel-edge', rollback: 'restore the pre-change proxy backup and verify its sha256'},
  {name: 'mcp-prod-dev', runtime: 'centraldark_centraldark-mcp-commander-mcp-1,centraldark_mcp_dev-mcp-1', owner: 'EasyPanel Compose recipes', dependsOn: ['panel-edge'], validate: 'curl -fsS http://127.0.0.1:9100/health && curl -fsS http://127.0.0.1:9102/health && docker inspect --format "{{.State.Status}}" centraldark_centraldark-mcp-commander-mcp-1 centraldark_mcp_dev-mcp-1', rollback: 'restore the previous compose revision; do not recreate volumes'},
  {name: 'cloudflared-prod-dev', runtime: 'centraldark-mcp-cloudflared,centraldark-mcp-dev-cloudflared', owner: 'existing Docker supervisors', dependsOn: ['mcp-prod-dev'], validate: 'docker inspect --format "{{.State.Status}}" centraldark-mcp-cloudflared centraldark-mcp-dev-cloudflared', rollback: 'restore the supervisor configuration and restart only the affected tunnel'},
  {name: 'instinto-superior', runtime: 'centraldark-instinto-superior-web', owner: 'existing Docker supervisor', dependsOn: ['cloudflared-prod-dev'], validate: 'docker inspect --format "{{.State.Status}}" centraldark-instinto-superior-web', rollback: 'restore the previous read-only .output release'},
  {name: 'cockpit-dev', runtime: 'centraldark-cockpit-dev', owner: 'existing Docker supervisor', dependsOn: ['instinto-superior'], validate: 'curl -fsS http://127.0.0.1:18080/ && docker inspect --format "{{.State.Status}}" centraldark-cockpit-dev', rollback: 'restore the previous cockpit recipe and bind mount'},
  {name: 'runner-contabo', runtime: 'centraldark-runner-contabo-1', owner: 'centraldark-runner-contabo-1.service / Actions Runner', dependsOn: ['cockpit-dev'], validate: 'systemctl is-active --quiet centraldark-runner-contabo-1.service && docker inspect --format "{{.State.Status}}" centraldark-runner-contabo-1', rollback: 'leave the Actions Runner supervisor unchanged'},
  {name: 'stupefied_boyd', runtime: 'stupefied_boyd', owner: 'temporary Docker container', dependsOn: ['runner-contabo'], validate: 'docker inspect --format "{{.State.Status}}" stupefied_boyd', rollback: 'do not promote; remove only with explicit approval'},
]);

if (process.argv[1]?.endsWith('RECIPES-INTEGRACAO.mjs')) {
  const rollback = process.argv.includes('--rollback');
  for (const step of integrationRecipe) console.log(`${rollback ? 'ROLLBACK' : 'APPLY'} ${step.name}: ${rollback ? step.rollback : step.validate}`);
}
