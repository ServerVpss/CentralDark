#!/usr/bin/env bash
# Only for the disposable, synthetic PR #2236 fixture with the candidate guard.
set -euo pipefail
test "${CD_MCP_DISPOSABLE_FIXTURE:-}" = "1"
export PGUSER="${PGUSER:-postgres}" PGDATABASE="${PGDATABASE:-postgres}"
log=$(mktemp "${TMPDIR:-/tmp}/cd-legacy-lock.XXXXXXXX")
id=$(psql -X -v ON_ERROR_STOP=1 -qAtc "select gen_random_uuid()")
[[ "$id" =~ ^[0-9a-f-]{36}$ ]]
psql -X -v ON_ERROR_STOP=1 -qAtc "insert into public.mcp_devices(id,user_id,device_name) values ('$id','00000000-0000-4000-8000-000000000001','lock-fixture')"
coproc HOLDER { stdbuf -oL psql -X -qAt -v ON_ERROR_STOP=1; }
holder_pid=$HOLDER_PID
printf '%s\n' 'begin;' "update public.mcp_devices set revoked_at=now() where id='$id';" '\echo LOCK_READY' >&"${HOLDER[1]}"
IFS= read -r ready <&"${HOLDER[0]}"
test "$ready" = LOCK_READY
if psql -X -qAt -v ON_ERROR_STOP=1 -c "set role service_role; set lock_timeout='200ms'; insert into public.mcp_remote_calls(user_id,device_id,tool_name,tool_args,metadata,timeout_at) values ('00000000-0000-4000-8000-000000000001','$id','list_processes','{}','{}',now()+interval '5 minutes')" > "$log" 2>&1; then
  printf 'expected lock timeout\n' >&2
  exit 1
fi
grep -q 'lock timeout' "$log"
printf '%s\n' 'rollback;' '\q' >&"${HOLDER[1]}"
wait "$holder_pid"
printf 'LEGACY_DEVICE_LOCK_PASS\n'
