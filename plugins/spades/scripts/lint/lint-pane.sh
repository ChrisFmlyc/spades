#!/usr/bin/env bash
set -euo pipefail

# SPADES Framework — display module lint
#
# The plugin ships one piece of code: the module in pane/ that shows a
# Markdown file beside the chat in Claude Code. ARCHITECTURE.md § The
# display module says it reads and draws, and does nothing else. This
# lint holds the plugin to that.
#
# The calls the module may make are stated here and nowhere else.

ALLOWED_CALLS='
$.clock.sleep
$.command.register
$.fs.exists
$.fs.list
$.fs.read
$.prompt.submit
$.session.cwd
$.session.root
$.tool.register
$.ui.close
$.ui.log
$.ui.open
$.ui.panes
$.ui.resolve
$.ui.selection
'
ALLOWED_IMPORTS='
claude-code
./types
'
PANE_FILES='
pane/hooks.json
pane/register.test.tsx
pane/register.tsx
pane/types/index.d.ts
'

# Checks, for the plugin tree:
#   1. pane/ holds exactly PANE_FILES
#   2. pane/hooks.json loads register.tsx and nothing else, and
#      .claude-plugin/plugin.json names that file and no other hooks
#   3. every engine call in register.tsx is in ALLOWED_CALLS. Claude
#      Code refuses a module that spells a call any other way than
#      `$.noun.method(...)`, and `claude plugin validate` reports it, so
#      reading the source for that spelling finds every call.
#   4. register.tsx imports from ALLOWED_IMPORTS only
#   5. outside pane/, the plugin ships Markdown, HTML templates and its
#      manifests. scripts/, tests/, evals/ and examples/ are maintainer
#      files, and .spades/ is this repository's own state.
#
# A self-test runs on every invocation: a copy of the module with one
# breach planted in it must still be rejected.
#
# Exit codes:
#   0  the plugin tree conforms; the self-test holds
#   1  a rule is broken, or the self-test no longer behaves
#   2  repo structure unexpected (no pane/ directory)

export LC_ALL=C.UTF-8

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"

# listed <value> <list>: is the value a line of the list?
listed() { printf '%s\n' "$2" | grep -qxF -- "$1"; }

# json_is <file> <expected>: is the file this JSON, spacing aside?
json_is() { [ "$(tr -d '[:space:]' < "$1")" = "$2" ]; }

# check_tree <root> <indent>: prints a FAIL line for each broken rule and
# returns how many there were.
check_tree() {
    local root="$1" indent="$2" bad=0 found line
    problem() { echo "${indent}FAIL: $1"; bad=$((bad + 1)); }

    found=$(cd "$root" && find pane -type f -o -type l | sort)
    while IFS= read -r line; do
        listed "$line" "$PANE_FILES" || problem "$line is not a file of the display module"
    done <<< "$found"
    while IFS= read -r line; do
        [ -z "$line" ] || listed "$line" "$found" || problem "$line is missing"
    done <<< "$PANE_FILES"

    json_is "$root/pane/hooks.json" '{"modules":["./register.tsx"]}' ||
        problem "pane/hooks.json loads something other than register.tsx"
    [ "$(grep -c '"hooks"' "$root/.claude-plugin/plugin.json")" = 1 ] &&
        grep -q '"hooks": "./pane/hooks.json"' "$root/.claude-plugin/plugin.json" ||
        problem "plugin.json names hooks other than pane/hooks.json"

    while IFS= read -r line; do
        [ -z "$line" ] || listed "$line" "$ALLOWED_CALLS" || problem "register.tsx calls $line"
    done < <(grep -oE '\$\.[A-Za-z]+(\.[A-Za-z]+)*' "$root/pane/register.tsx" | sort -u)

    while IFS= read -r line; do
        [ -z "$line" ] || listed "$line" "$ALLOWED_IMPORTS" || problem "register.tsx imports $line"
    done < <(grep -oE "(from|import|require)[[:space:]]*\(?[[:space:]]*['\"\`][^'\"\`]*" "$root/pane/register.tsx" |
        sed -E "s/^[^'\"\`]*['\"\`]//" | sort -u)

    while IFS= read -r line; do
        [ -z "$line" ] || problem "$line is not Markdown, a template or a manifest"
    done < <(cd "$root" && find . \
        \( -path ./pane -o -path ./scripts -o -path ./tests -o -path ./evals -o -path ./examples \
           -o -path ./.spades -o -path ./.claude-plugin/types \) -prune -o \
        \( -type f -o -type l \) ! -name '*.md' ! -name '*.html' \
        ! -path ./.claude-plugin/plugin.json ! -path ./.codex-plugin/plugin.json \
        ! -path ./tsconfig.json ! -name .DS_Store -print | sed 's#^\./##' | sort)

    return "$bad"
}

if [ ! -d "$REPO_ROOT/pane" ]; then
    echo "lint-pane: no pane directory at $REPO_ROOT/pane" >&2
    exit 2
fi

tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT

fail=0
check_tree "$REPO_ROOT" "  " || fail=$?
if [ "$fail" -eq 0 ]; then
    echo "  ok:   the display module reads and draws, and is the only code shipped"
fi

# --- Self-test ----------------------------------------------------------
# Each planted tree is the module with one breach, or none.
echo
self_test() {
    local name="$1" pattern="$2" out rc=0 tree="$tmp/$1"
    mkdir -p "$tree"
    cp -r "$REPO_ROOT/pane" "$tree/pane"
    mkdir "$tree/.claude-plugin"
    cp "$REPO_ROOT/.claude-plugin/plugin.json" "$tree/.claude-plugin/"
    ( cd "$tree" && plant ) || { echo "  FAIL: could not plant $name"; fail=$((fail + 1)); return; }
    out=$(check_tree "$tree" "") || rc=$?
    if [ -z "$pattern" ] && [ "$rc" -eq 0 ]; then
        echo "  ok:   $name still passes"
    elif [ -n "$pattern" ] && [ "$rc" -eq 1 ] && printf '%s\n' "$out" | grep -qF -- "$pattern"; then
        echo "  ok:   $name still rejected"
    else
        echo "  FAIL: $name should ${pattern:+fail on \"$pattern\"}${pattern:-pass}; $rc failure(s): ${out:-none}"
        fail=$((fail + 1))
    fi
}

plant() { :; }
self_test unchanged ""
plant() { echo 'const save = ($: EngineInterface) => $.fs.write("a", "b")' >> pane/register.tsx; }
self_test file-write 'calls $.fs.write'
plant() { echo 'const run = ($: EngineInterface) => $.process.run("id")' >> pane/register.tsx; }
self_test process 'calls $.process.run'
plant() { echo 'const get = ($: EngineInterface) => $.http.fetch("https://example.com")' >> pane/register.tsx; }
self_test network 'calls $.http.fetch'
plant() { echo "import { z } from 'zod'" >> pane/register.tsx; }
self_test dependency 'imports zod'
plant() { echo "const z = import('zod')" >> pane/register.tsx; }
self_test dynamic-import 'imports zod'
plant() { echo '{"dependencies":{"zod":"4"}}' > pane/package.json; }
self_test package-file 'pane/package.json is not a file'
plant() { echo '{ "modules": ["./register.tsx", "./other.tsx"] }' > pane/hooks.json; }
self_test second-module 'loads something other than register.tsx'
plant() { sed -i.bak 's#"./pane/hooks.json"#"./hooks/hooks.json"#' .claude-plugin/plugin.json && rm .claude-plugin/plugin.json.bak; }
self_test other-hooks 'names hooks other than pane/hooks.json'
plant() { mkdir -p skills/scope && echo 'print(1)' > skills/scope/run.py; }
self_test stray-code 'skills/scope/run.py is not Markdown'

echo
if [ "$fail" -eq 0 ]; then
    echo "lint-pane: the module keeps to its limits; self-test holds"
    exit 0
fi
echo "lint-pane: $fail failure(s)"
exit 1
