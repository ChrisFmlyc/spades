#!/usr/bin/env bash
set -euo pipefail

# SPADES Framework — plugin version lint
#
# The plugin version is written in five places, which AGENTS.md
# § Versioning lists. An updater reads one of them, so a place left
# behind gives its users an old version number or no update at all.
# This lint checks that all five hold the same X.Y.Z.
#
# A self-test runs on every invocation: a copy of the five with one
# place changed must still be rejected.
#
# Exit codes:
#   0  all five match; the self-test holds
#   1  a place differs or holds no version, or the self-test no longer
#      behaves
#   2  repo structure unexpected (a file is missing)

PLUGIN_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
MARKET_ROOT="$(cd "$PLUGIN_ROOT/../.." && pwd)"

FILES='
.claude-plugin/marketplace.json
plugins/spades/.claude-plugin/plugin.json
plugins/spades/.codex-plugin/plugin.json
plugins/spades/.spades/version
'

# versions <root>: "<place> <version>" for each of the five.
versions() {
    local root="$1" file
    for file in $FILES; do
        case "$file" in
            *.json) sed -nE "s#^[[:space:]]*\"version\": \"([^\"]*)\".*#$file \1#p" "$root/$file" ;;
            *) sed -nE "s#^spades_version=(.*)\$#$file \1#p" "$root/$file" ;;
        esac
    done
}

# check <root> <indent>: prints what is wrong and returns 1, or prints
# nothing and returns 0.
check() {
    local root="$1" indent="$2" all want
    all=$(versions "$root")
    want=$(printf '%s\n' "$all" | sed -nE '/plugins\/spades\/\.claude-plugin/s/.* //p')
    if [ "$(printf '%s\n' "$all" | grep -c .)" -ne 5 ]; then
        echo "${indent}FAIL: expected a version in five places, found:"
        printf '%s\n' "$all" | sed "s/^/${indent}      /"
        return 1
    fi
    if ! printf '%s\n' "$want" | grep -qE '^[0-9]+\.[0-9]+\.[0-9]+$'; then
        echo "${indent}FAIL: plugin.json version '$want' is not X.Y.Z"
        return 1
    fi
    if [ "$(printf '%s\n' "$all" | sed 's/.* //' | sort -u)" != "$want" ]; then
        echo "${indent}FAIL: the plugin version differs between its five places:"
        printf '%s\n' "$all" | sed "s/^/${indent}      /"
        return 1
    fi
}

for file in $FILES; do
    if [ ! -f "$MARKET_ROOT/$file" ]; then
        echo "lint-plugin-version: no $file under $MARKET_ROOT" >&2
        exit 2
    fi
done

tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT

fail=0
if check "$MARKET_ROOT" "  "; then
    echo "  ok:   all five places hold $(versions "$MARKET_ROOT" | sed -n '1s/.* //p')"
else
    fail=1
fi

# --- Self-test ----------------------------------------------------------
echo
self_test() {
    local name="$1" file="$2" edit="$3" want="$4" tree="$tmp/$1" one rc=0
    for one in $FILES; do
        mkdir -p "$tree/$(dirname "$one")"
        sed -E 's/[0-9]+\.[0-9]+\.[0-9]+/1.2.3/' "$MARKET_ROOT/$one" > "$tree/$one"
    done
    sed -E "$edit" "$tree/$file" > "$tree/edited" && mv "$tree/edited" "$tree/$file"
    check "$tree" "" > "$tree/out" || rc=1
    if [ "$rc" -eq "$want" ]; then
        echo "  ok:   $name still $([ "$want" -eq 0 ] && echo passes || echo rejected)"
    else
        echo "  FAIL: $name: $(cat "$tree/out")"
        fail=$((fail + 1))
    fi
}

self_test matching .claude-plugin/marketplace.json '' 0
self_test marketplace-behind .claude-plugin/marketplace.json 's/("version": "1\.2\.)3"$/\12"/' 1
self_test codex-behind plugins/spades/.codex-plugin/plugin.json 's/1\.2\.3/1.2.2/' 1
self_test pin-behind plugins/spades/.spades/version 's/^(spades_version=).*/\11.2.2/' 1
self_test codex-without-version plugins/spades/.codex-plugin/plugin.json '/"version"/d' 1
self_test longer-version plugins/spades/.codex-plugin/plugin.json 's/1\.2\.3/1.2.30/' 1

echo
if [ "$fail" -eq 0 ]; then
    echo "lint-plugin-version: all five match; self-test holds"
    exit 0
fi
echo "lint-plugin-version: $fail failure(s)"
exit 1
