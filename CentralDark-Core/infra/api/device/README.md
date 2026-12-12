# Dispositivos

Owner: [router de pareamento](../../../apps/modulos/mcp/src/device-pairing.js). O [Traefik](../../easypanel/traefik/centraldark-api.yaml) publica apenas `/device/desktop/start`, `/device/desktop/session/check`, `/device/pair/start`, `/device/pair/status`, `/device/token/refresh`, `/device/heartbeat`, `/device/devices/self/revoke` com os métodos previstos. Aprovação e administração de dispositivos não entram no conjunto público por inferência. Pareamento/heartbeat não provam execução.
