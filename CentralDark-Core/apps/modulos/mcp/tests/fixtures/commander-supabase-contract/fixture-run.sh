set -euo pipefail
pgdir=$(mktemp -d /tmp/cd-pg.XXXXXXXX)
trap 'pg_ctl -D "$pgdir" -m fast -w stop >/dev/null 2>&1 || true' EXIT
initdb -D "$pgdir" -A trust --no-locale -E UTF8 >/dev/null
pg_ctl -D "$pgdir" -o "-c listen_addresses='' -k $pgdir" -w start >/dev/null
psql -h "$pgdir" -d postgres -X -v ON_ERROR_STOP=1 -Atc 'show server_version'
psql -h "$pgdir" -d postgres -X -v ON_ERROR_STOP=1 -q -f /proof/fixture-baseline.sql
psql -h "$pgdir" -d postgres -X -v ON_ERROR_STOP=1 -q -f /proof/supabase/migrations/20261213005843_centraldark_commander_server_contract.sql
psql -h "$pgdir" -d postgres -X -v ON_ERROR_STOP=1 -qAt -f /proof/fixture-tests.sql
echo FIXTURE_PSQL_COMPLETE
