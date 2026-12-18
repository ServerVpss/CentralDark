# Commander Supabase contract — isolated proof

Mission CD-MCP-API-MOTOR-20261212, parent PR #2236. Prepared under !ANTECIPAR. Do not apply a production migration as an agent (RULES.md line 41). This is not a production deployment or a full device pairing implementation.

Migration: CentralDark-Core/supabase/migrations/20261213005843_centraldark_commander_server_contract.sql.
Reuse the existing mcp_devices/mcp_remote_calls, Auth/session verifier and private user:<UUID> channel. No new application tables, Edge Functions, secrets or services. Existing rows remain unbound/offline; only the backend can bind a device after explicit consent. The API must validate its authenticated account and device grant before calling RPCs with service_role. Never hand a service key to the desktop. No direct authenticated/anon table access. The server must choose the per-tool allowlist from its authorized catalog, not from client capabilities. A pairing_only token is not a permanent grant.

RPC contract: bind (explicit grant); heartbeat (only after validated channel and motor readiness); enqueue (caller session, device owner and allowlist); pending (recovery); claim (atomic, never fail open); finish (claim receipt); result (request session); revoke (owner); sweep (existing maintenance scheduler). The migration prepares these operations; the existing API/router still needs to wire them. The result event call_result is a CentralDark proposed contract (the upstream private hosted server's exact result event is not verified). It carries IDs and terminal status, not results. The queue remains authoritative.

## Reproduce locally only
From a checkout of this branch, copy fixture-baseline.sql, fixture-tests.sql, fixture-run.sh to a disposable directory, and copy the migration into its supabase/migrations/ directory with the same filename. Mount that directory read-only at /proof:
```sh
docker run --pull never --rm --network none --user postgres --mount "type=bind,source=$PWD,target=/proof,readonly" --entrypoint bash postgres:17.11-bookworm /proof/fixture-run.sh
```
Image observed sha256:018dbecf6a31cfed1f83c218b5e428a52ac389ad46e495f72831641db49d85a9. The fixture uses synthetic users, local Auth/Realtime tables and the real SQL of the three applied migrations and realtime.send function. It does NOT run GoTrue, PostgREST or a live WebSocket. R3: PostgreSQL 17.11, 52 SQL assertions, two concurrent claim sessions (one CLAIM, one NO_CLAIM), exit 0, FIXTURE_PSQL_COMPLETE. R2 correctly rejected a service assertion that retained a synthetic user JWT; fixture reset corrected, guard unchanged.

## Before human production application
- Reconcile applied foundation 20261127211129 and Broadcast 20261206060850 with canonical migration history; do not duplicate their effects.
- Compare live schema, policies, grants and migration history with the baseline. Require no pending/executing calls and a confirmed backup/rollback decision. Apply in the existing reviewed migration workflow, as the authorized human.
- Validate actual private Realtime channel, Presence, PostgREST RPC exposure and service-role use without exposing keys.
- Wire existing device pairing, persistent scoped grant, revocation, API and managed motor. Keep Tailscale fallback until E2E replacement is proved.
- Integrate sweep with existing scheduler; decide retention policy before deleting any data. Do not assume revocation can undo an already-running local side effect.
- Validate hosted RPC, RLS, two owners, expired session, cross-device, concurrency and ChatGPT native connector. Do not activate unbound devices automatically.

Rollback before any usage: review revoking newly granted service_role function/table access and stopping the new API integration; preserve data and existing tables. Do not automatically drop columns, functions, or policies after use. Prepare a reviewed reverse migration from current state and restore only if the authorized human approves.
