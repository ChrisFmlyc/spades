#!/usr/bin/env bash
# Session check: exits 0 while a token issued at <issued-at> (Unix
# seconds) is still valid, and 1 once it has expired.
set -euo pipefail

SESSION_TTL_SECONDS=3600

issued_at="${1:?usage: session.sh <issued-at> [now]}"
now="${2:-$(date +%s)}"

if (( now - issued_at < SESSION_TTL_SECONDS )); then
  exit 0
fi
echo "session expired" >&2
exit 1
