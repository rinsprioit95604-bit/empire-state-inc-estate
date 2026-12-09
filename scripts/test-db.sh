#!/usr/bin/env bash
# Applies all migrations + seed to a throwaway local PostgreSQL database and runs the RLS test suite.
# Requires a local Postgres (psql/createdb on PATH). Uses DATABASE_ADMIN_URL if set, else local defaults.
set -euo pipefail
cd "$(dirname "$0")/../supabase"
DB="${ESI_TEST_DB:-esi_rls_test}"
PSQL="psql -q -v ON_ERROR_STOP=1"

dropdb --if-exists "$DB" >/dev/null 2>&1 || true
createdb "$DB"
for f in tests/00_local_supabase_stub.sql migrations/*.sql seed.sql; do
  $PSQL -d "$DB" -f "$f" >/dev/null
done
out=$($PSQL -At -d "$DB" -f tests/rls_test.sql 2>&1)
echo "$out" | grep -E "ok -|FAILED|ERROR" | sed 's/^psql:[^ ]* //'
echo "$out" | grep -q "ALL RLS TESTS PASSED" && echo "✔ ALL RLS TESTS PASSED" || { echo "✘ RLS tests failed"; exit 1; }
dropdb "$DB"
