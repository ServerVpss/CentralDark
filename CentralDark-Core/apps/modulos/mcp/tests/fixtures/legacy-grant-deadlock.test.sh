#!/usr/bin/env bash
# Only for the disposable synthetic PR #2236 fixture with the candidate guard.
set -euo pipefail
test "${CD_MCP_DISPOSABLE_FIXTURE:-}" = "1"
export PGUSER="${PGUSER:-postgres}" PGDATABASE="${PGDATABASE:-postgres}"
user=00000000-0000-4000-8000-000000000001
session=00000000-0000-4000-8000-000000000011
device=$(psql -X -v ON_ERROR_STOP=1 -qAtc "select gen_random_uuid()")
[[ "$device" =~ ^[0-9a-f-]{36}$ ]]
psql -X -v ON_ERROR_STOP=1 -qAtc "insert into public.mcp_devices(id,user_id,device_name) values ('$device','$user','deadlock-fixture')"
call=$(psql -X -v ON_ERROR_STOP=1 -qAtc "set role service_role; insert into public.mcp_remote_calls(user_id,device_id,tool_name,tool_args,metadata,timeout_at) values ('$user','$device','list_processes','{}','{}',now()+interval '5 minutes') returning id")
[[ "$call" =~ ^[0-9a-f-]{36}$ ]]
coproc A { stdbuf -oL psql -X -qAt; }
apid=$A_PID
coproc B { stdbuf -oL psql -X -qAt; }
bpid=$B_PID
printf '%s\n' 'begin;' 'set local role service_role;' "do \$\$ begin perform 1 from public.mcp_remote_calls where id='$call' for update; end \$\$;" '\echo A_READY' >&"${A[1]}"
printf '%s\n' 'begin;' 'set local role service_role;' "do \$\$ begin perform 1 from public.mcp_devices where id='$device' for update; end \$\$;" '\echo B_READY' >&"${B[1]}"
IFS= read -r ar <&"${A[0]}"
IFS= read -r br <&"${B[0]}"
test "$ar" = A_READY
test "$br" = B_READY
printf '%s\n' "update public.mcp_remote_calls set status='executing',claim_id=gen_random_uuid(),claimed_at=now() where id='$call';" '\echo A_RESULT :SQLSTATE' >&"${A[1]}"
printf '%s\n' "do \$\$ begin perform public.mcp_commander_revoke('$user','$session','$device'); end \$\$;" '\echo B_RESULT :SQLSTATE' >&"${B[1]}"
IFS= read -r ar <&"${A[0]}"
IFS= read -r br <&"${B[0]}"
printf '%s\n' 'rollback;' '\q' >&"${A[1]}"
printf '%s\n' 'rollback;' '\q' >&"${B[1]}"
wait "$apid"
wait "$bpid"
case "$ar|$br" in
  'A_RESULT 40P01|B_RESULT 00000'|'A_RESULT 00000|B_RESULT 40P01')
    printf 'DEADLOCK_REPRODUCED %s %s\n' "$ar" "$br" ;;
  *) printf 'unexpected outcomes: %s %s\n' "$ar" "$br" >&2; exit 1 ;;
esac
