set -euo pipefail
pgdir=$(mktemp -d /tmp/cd-pg.XXXXXXXX)
trap 'pg_ctl -D "$pgdir" -m fast -w stop >/dev/null 2>&1 || true' EXIT
initdb -D "$pgdir" -A trust --no-locale -E UTF8 >/dev/null
pg_ctl -D "$pgdir" -o "-c listen_addresses='' -k $pgdir" -w start >/dev/null
psql -h "$pgdir" -d postgres -X -v ON_ERROR_STOP=1 -Atc 'show server_version'
psql -h "$pgdir" -d postgres -X -v ON_ERROR_STOP=1 -q -f /proof/fixture-baseline.sql
psql -h "$pgdir" -d postgres -X -v ON_ERROR_STOP=1 -q -f /proof/supabase/migrations/20261213005843_centraldark_commander_server_contract.sql
psql -h "$pgdir" -d postgres -X -v ON_ERROR_STOP=1 -qAt -f /proof/fixture-tests.sql
# Two independent database sessions compete for the same recovered call.
call_id=$(psql -h "$pgdir" -d postgres -X -qAt -v ON_ERROR_STOP=1 -c "set role service_role; select call_id from public.mcp_commander_pending('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000011','00000000-0000-4000-8000-000000000103')")
test -n "$call_id"
query="set role service_role; select case when public.mcp_commander_claim('00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000011','00000000-0000-4000-8000-000000000103','$call_id') is null then 'NO_CLAIM' else 'CLAIM' end"
psql -h "$pgdir" -d postgres -X -qAt -v ON_ERROR_STOP=1 -c "$query" > "$pgdir/claim-a" & a=$!
psql -h "$pgdir" -d postgres -X -qAt -v ON_ERROR_STOP=1 -c "$query" > "$pgdir/claim-b" & b=$!
wait "$a"
wait "$b"
cat "$pgdir/claim-a" "$pgdir/claim-b"
test "$(cat "$pgdir/claim-a" "$pgdir/claim-b" | grep -cx CLAIM)" = 1
test "$(cat "$pgdir/claim-a" "$pgdir/claim-b" | grep -cx NO_CLAIM)" = 1
echo CONCURRENT_CLAIM_PASS
echo FIXTURE_PSQL_COMPLETE
