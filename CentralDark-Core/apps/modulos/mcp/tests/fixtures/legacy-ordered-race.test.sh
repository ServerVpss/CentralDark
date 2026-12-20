#!/usr/bin/env bash
# Only for the disposable synthetic PR #2236 fixture with the ordered candidate.
set -euo pipefail
test "${CD_MCP_DISPOSABLE_FIXTURE:-}" = "1"
export PGUSER="${PGUSER:-postgres}" PGDATABASE="${PGDATABASE:-postgres}"
dir=$(mktemp -d "${TMPDIR:-/tmp}/cd-ordered-race.XXXXXXXX")
user=00000000-0000-4000-8000-000000000001
session=00000000-0000-4000-8000-000000000011
for i in {1..10}; do
  device=$(psql -X -v ON_ERROR_STOP=1 -qAtc "select gen_random_uuid()")
  [[ "$device" =~ ^[0-9a-f-]{36}$ ]]
  psql -X -v ON_ERROR_STOP=1 -qAtc "insert into public.mcp_devices(id,user_id,device_name) values ('$device','$user','ordered-race-$i')"
  call=$(psql -X -v ON_ERROR_STOP=1 -qAtc "set role service_role; insert into public.mcp_remote_calls(user_id,device_id,tool_name,tool_args,metadata,timeout_at) values ('$user','$device','list_processes','{}','{}',now()+interval '5 minutes') returning id")
  [[ "$call" =~ ^[0-9a-f-]{36}$ ]]
  psql -X -v ON_ERROR_STOP=1 -qAtc "set role service_role; do \$\$ begin perform public.mcp_commander_claim('$user',null,'$device','$call'); exception when insufficient_privilege then null; end \$\$;" > "$dir/claim-$i.log" 2>&1 &
  claim_pid=$!
  psql -X -v ON_ERROR_STOP=1 -qAtc "set role service_role; select public.mcp_commander_revoke('$user','$session','$device');" > "$dir/revoke-$i.log" 2>&1 &
  revoke_pid=$!
  if ! wait "$claim_pid"; then cat "$dir/claim-$i.log" >&2; exit 1; fi
  if ! wait "$revoke_pid"; then cat "$dir/revoke-$i.log" >&2; exit 1; fi
  grep -qx t "$dir/revoke-$i.log"
  state=$(psql -X -v ON_ERROR_STOP=1 -qAtc "select (d.revoked_at is not null and c.status='cancelled') from public.mcp_devices d join public.mcp_remote_calls c on c.device_id=d.id where d.id='$device' and c.id='$call'")
  test "$state" = t
done
printf 'ORDERED_LEGACY_REVOKE_RACE_PASS 10/10\n'
