#!/usr/bin/env bash
# Restore drill: proves that a backup can really be restored.
# It never touches the real database: it restores into a NEW throwaway database and deletes it at the end.
#
#   ./scripts/restore-drill.sh --from-current       dump the database from .env / PG* variables, then restore the copy
#   ./scripts/restore-drill.sh university.dump      restore an archive made by the backup workflow
#   ./scripts/restore-drill.sh university.dump.gpg  the same, encrypted (BACKUP_KEY must hold the key)
#   --keep                                           keep the throwaway database to look at it
#
# Checks: the archive lists every university table, pg_restore finishes without errors,
# the migrations run on the copy, row counts are shown (and compared with the source for --from-current),
# and the API starts against the copy and answers /api/health.
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ -f .env ]]; then set -a; source .env; set +a; fi

source_mode="" archive="" keep=false
for arg in "$@"; do
  case "$arg" in
    --from-current) source_mode=current ;;
    --keep) keep=true ;;
    *) archive="$arg" ;;
  esac
done
if [[ -z "$source_mode" && -z "$archive" ]]; then
  echo "Usage: $0 --from-current | <archive.dump[.gpg]> [--keep]"; exit 2
fi

work="$(mktemp -d)"
umask 077
source_db="${PGDATABASE:-kbtu_ums}"
drill_db="ums_restore_drill_$(date +%Y%m%d_%H%M%S)"
server_pid=""
cleanup() {
  [[ -n "$server_pid" ]] && kill "$server_pid" 2>/dev/null || true
  if [[ "$keep" == false ]]; then dropdb --if-exists "$drill_db" 2>/dev/null || true; fi
  rm -rf -- "$work"
}
trap cleanup EXIT

tables=(students teachers rooms courses enrollments class_sessions attendance_records attestation
        user_credentials password_history portal_staff portal_credentials portal_audit portal_events)

echo "1/6 Archive"
if [[ "$source_mode" == current ]]; then
  # Same options as .github/workflows/database-backup.yml
  pg_dump --format=custom --schema=public --no-owner --no-acl \
    --exclude-table-data=public.portal_sessions --file="$work/ums.dump" "$source_db"
  archive="$work/ums.dump"
elif [[ "$archive" == *.gpg ]]; then
  [[ -n "${BACKUP_KEY:-}" ]] || { echo "Set BACKUP_KEY to decrypt $archive"; exit 1; }
  printf '%s' "$BACKUP_KEY" | gpg --batch --yes --pinentry-mode loopback --passphrase-fd 0 \
    --decrypt "$archive" > "$work/ums.dump"
  archive="$work/ums.dump"
fi
[[ -s "$archive" ]] || { echo "Archive $archive is missing or empty"; exit 1; }

echo "2/6 Table inventory"
pg_restore --list "$archive" > "$work/contents"
for table in "${tables[@]}"; do
  grep -q "TABLE DATA public $table " "$work/contents" || { echo "   MISSING table data: $table"; exit 1; }
done
echo "   all ${#tables[@]} university tables are in the archive"

echo "3/6 Restore into the throwaway database $drill_db"
createdb "$drill_db"
# The archive (pg_dump --schema=public) creates schema "public" itself; a new database already has it,
# and --exit-on-error would stop on "schema public already exists". So remove the empty one first.
psql -X -q -d "$drill_db" -c 'DROP SCHEMA public'
started=$(date +%s)
pg_restore --no-owner --no-acl --exit-on-error -d "$drill_db" "$archive"
echo "   restored in $(( $(date +%s) - started )) s"

echo "4/6 Migrations on the copy"
PGDATABASE="$drill_db" node src/migrate.js | sed 's/^/   /'

echo "5/6 Row counts"
count() { psql -X -At -d "$1" -c "SELECT count(*) FROM public.$2"; }
failed=0
printf '   %-22s %10s %10s\n' table restored source
for table in "${tables[@]}"; do
  restored=$(count "$drill_db" "$table")
  if [[ "$source_mode" == current ]]; then
    original=$(count "$source_db" "$table")
    mark=""; [[ "$restored" == "$original" ]] || { mark="  <- DIFFERENT"; failed=1; }
    printf '   %-22s %10s %10s%s\n' "$table" "$restored" "$original" "$mark"
  else
    printf '   %-22s %10s %10s\n' "$table" "$restored" "-"
  fi
done
[[ $failed == 0 ]] || { echo "Row counts differ"; exit 1; }

echo "6/6 API against the copy"
port=$(( 40000 + RANDOM % 10000 ))
PGDATABASE="$drill_db" PORT=$port NODE_ENV=development node src/index.js > "$work/server.log" 2>&1 &
server_pid=$!
for _ in $(seq 1 30); do
  if health=$(curl -fsS "http://localhost:$port/api/health" 2>/dev/null); then break; fi
  sleep 0.5
done
[[ -n "${health:-}" ]] || { echo "   the API did not start:"; cat "$work/server.log"; exit 1; }
echo "   $health"

echo "Restore drill passed: $(date '+%Y-%m-%d %H:%M'), archive $(du -h "$archive" | cut -f1), PostgreSQL $(psql -X -At -d "$drill_db" -c 'SHOW server_version')."
[[ "$keep" == true ]] && echo "The copy is kept as $drill_db (dropdb $drill_db to delete it)."
