#!/usr/bin/env bash
# Full database backup with pg_dump (custom format, restorable with pg_restore).
#
#   DATABASE_URL='<connection string>' bash scripts/backup.sh [output-directory]
#
# The backup holds personal data. It is written outside the repository by default
# (~/kabanmochi-backups) with owner-only permissions. Never commit it.
set -euo pipefail

url="${BACKUP_DATABASE_URL:-${DATABASE_URL:-}}"
if [ -z "$url" ]; then
  echo "backup: set DATABASE_URL (or BACKUP_DATABASE_URL) to the database to back up" >&2
  exit 1
fi
if ! command -v pg_dump >/dev/null 2>&1; then
  echo "backup: pg_dump not found. Install the PostgreSQL client tools, version 16 or newer." >&2
  exit 1
fi

out_dir="${1:-$HOME/kabanmochi-backups}"
repo_root="$(cd "$(dirname "$0")/../.." && pwd)"
mkdir -p "$out_dir"
case "$(cd "$out_dir" && pwd)/" in
  "$repo_root"/*)
    echo "backup: refusing to write inside the Git repository. Choose a directory outside it." >&2
    exit 1
    ;;
esac

umask 077
file="$out_dir/kabanmochi-$(TZ=Asia/Tokyo date +%Y%m%d-%H%M%S).dump"
pg_dump --dbname="$url" --format=custom --no-owner --no-privileges --file="$file"
pg_restore --list "$file" >/dev/null
rows="$(psql "$url" -At -c 'select count(*) from applications' 2>/dev/null || echo '?')"
echo "backup: wrote $file ($(du -h "$file" | cut -f1)), applications: $rows"
echo "backup: keep this file off Git and off shared folders. It contains personal data."
