#!/usr/bin/env bash
# Prove 0009 GP privacy on a throwaway local Postgres. Nothing hosted is touched.
# Needs Postgres 15+ binaries (initdb, pg_ctl, psql) on this machine.
#   npm run test:sql
set -euo pipefail
cd "$(dirname "$0")/../.."
BIN="$(dirname "$(command -v pg_ctl 2>/dev/null || ls -d /usr/lib/postgresql/*/bin/pg_ctl | sort -V | tail -1)")"
DIR="$(mktemp -d)"
PORT="$(( 54000 + RANDOM % 1000 ))"
cleanup() { "$BIN/pg_ctl" -D "$DIR/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$DIR"; }
trap cleanup EXIT
"$BIN/initdb" -D "$DIR/data" -U owner --auth=trust >/dev/null
"$BIN/pg_ctl" -D "$DIR/data" -o "-p $PORT -k $DIR -c listen_addresses=''" -l "$DIR/log" -w start >/dev/null
q() { "$BIN/psql" -X -q -t -v ON_ERROR_STOP=1 -h "$DIR" -p "$PORT" "$@"; }
q -U owner -d postgres -c "create database desk"
q -U owner -d desk -f supabase/tests/supabase_shim.sql
# Migrations run as postgres (not a superuser), like the Supabase SQL editor.
for f in supabase/migrations/0*.sql; do
  echo "apply $f"
  q -U postgres -d desk -f "$f"
done
q -U postgres -d desk -f supabase/tests/gp_privacy.test.sql
