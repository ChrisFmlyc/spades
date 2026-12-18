#!/usr/bin/env bash
# Prints a greeting for the named person, in the requested language.
set -euo pipefail

name="${1:?usage: greet.sh <name> [lang]}"
lang="${2:-en}"

case "$lang" in
  en) echo "Hello, $name" ;;
  fr) echo "Bonjour, $name" ;;
  *)  echo "unsupported language: $lang" >&2; exit 2 ;;
esac
