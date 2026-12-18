#!/usr/bin/env bash
# Checks for src/greet.sh and src/session.sh. Exits non-zero on the
# first failure.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

expect() { # <label> <expected> <actual>
  if [ "$2" != "$3" ]; then
    echo "FAIL $1: expected '$2', got '$3'" >&2
    exit 1
  fi
  echo "ok   $1"
}

expect "default language" "Hello, Ana"   "$(src/greet.sh Ana)"
expect "english"          "Hello, Ana"   "$(src/greet.sh Ana en)"
expect "french"           "Bonjour, Ana" "$(src/greet.sh Ana fr)"

if ! src/session.sh 1000 2000; then
  echo "FAIL live session rejected" >&2
  exit 1
fi
echo "ok   live session"
if src/session.sh 1000 9000 2>/dev/null; then
  echo "FAIL expired session accepted" >&2
  exit 1
fi
echo "ok   expired session"
