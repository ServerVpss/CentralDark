export const integrationRecipe = Object.freeze([
  {name: 'panel-edge', dependsOn: [], validate: 'node --check /etc/centraldark/panel-edge/proxy.mjs', rollback: 'restore the pre-change proxy backup and verify its sha256'},
  {name: 'mcp-prod-dev', dependsOn: ['panel-edge'], validate: 'curl -fsS http://127.0.0.1:9100/health && curl -fsS http://127.0.0.1:9102/health', rollback: 'restore the previous compose revision; do not recreate volumes'},
  {name: 'cloudflared-prod-dev', dependsOn: ['mcp-prod-dev'], validate: 'docker inspect --format "{{.State.Status}}" cloudflared-prod cloudflared-dev', rollback: 'restore the supervisor configuration and restart only the affected tunnel'},
  {name: 'instinto-superior', dependsOn: ['cloudflared-prod-dev'], validate: 'docker inspect --format "{{.State.Status}}" centraldark-instinto-superior-web', rollback: 'restore the previous read-only .output release'},
  {name: 'cockpit-dev', dependsOn: ['instinto-superior'], validate: 'curl -fsS http://127.0.0.1:18080/', rollback: 'restore the previous cockpit recipe and bind mount'},
  {name: 'runner-contabo', dependsOn: ['cockpit-dev'], validate: 'docker inspect --format "{{.State.Status}}" centraldark-runner', rollback: 'leave the Actions Runner supervisor unchanged'},
  {name: 'stupefied_boyd', dependsOn: ['runner-contabo'], validate: 'docker inspect --format "{{.State.Status}}" stupefied_boyd', rollback: 'do not promote; remove only with explicit approval'},
]);

if (process.argv[1]?.endsWith('RECIPES-INTEGRACAO.mjs')) {
  const rollback = process.argv.includes('--rollback');
  for (const step of integrationRecipe) console.log(`${rollback ? 'ROLLBACK' : 'APPLY'} ${step.name}: ${rollback ? step.rollback : step.validate}`);
}
