#!/usr/bin/env bash
set -euo pipefail

# SPADES Framework — display module lint
#
# The plugin ships one piece of code: the module in pane/ that shows a
# Markdown file beside the chat in Claude Code. ARCHITECTURE.md § The
# display module says it reads and draws, and does nothing else. This
# lint holds the plugin to that.
#
# What the module may use is stated here and nowhere else, one line for
# each entry of the report `claude plugin validate --json` makes of it.

ALLOWED='
call clock.sleep
call command.register
call fs.exists
call fs.list
call fs.read
call prompt.submit
call session.cwd
call session.root
call state.get
call state.set
call tool.register
call ui.close
call ui.log
call ui.open
call ui.panes
call ui.resolve
call ui.selection
hook command.run {"matcher":{"has":{"command":{"is":"pane"}}}}
hook session.start {"matcher":{"has":{}}}
hook tool.call {"matcher":{"has":{"tool":{"anyOf":[{"is":"Write"},{"is":"Edit"}]}}}}
hook tool.call {"matcher":{"has":{"tool":{"is":"AskUserQuestion"}}}}
hook tool.check {"matcher":{"has":{"tool":{"is":"mcp__spades__show"}}}}
hook tool.run {"matcher":{"has":{"tool":{"is":"mcp__spades__show"}}}}
hook ui.render {"matcher":{"has":{"component":{"is":"Pane"},"requestId":{"is":"spades"}}}}
module ./register.tsx
uses.registers.command pane
uses.registers.tool show
uses.state.reads.plugin spades
uses.state.writes.plugin spades
'
ALLOWED_IMPORTS='
claude-code
./types
'
MANIFEST_KEYS='
author
description
homepage
hooks
keywords
license
name
repository
types
version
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
#      .claude-plugin/plugin.json names that file, no other hooks, and
#      has no key outside MANIFEST_KEYS, such as one that starts a server
#   3. Claude Code accepts the module, and its report of what the module
#      calls, hooks, registers and reaches is exactly ALLOWED. Claude Code
#      reads the compiled module, so spelling and comments change nothing,
#      and it refuses one whose calls it cannot read, such as one that
#      keeps `$` under another name.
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
#   1  a rule is broken, the self-test no longer behaves, or `claude` or
#      `jq` is missing
#   2  repo structure unexpected (no pane/ directory)

export LC_ALL=C.UTF-8
export CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"

# listed <value> <list>: is the value a line of the list?
listed() { printf '%s\n' "$2" | grep -qxF -- "$1"; }

# json_is <file> <expected>: is the file this JSON, spacing aside?
json_is() { [ "$(tr -d '[:space:]' < "$1")" = "$2" ]; }

# uses_of <report>: what Claude Code says the module uses, one entry to a
# line. State is listed by whose it is, since a module can read what Claude
# Code and other plugins hold, such as the person's permission rules. `isGate`,
# `hasCatch` and the like say how Claude Code treats a hook, not what it reaches.
uses_of() {
    printf '%s' "$1" | jq -r '
        .contents[].modules[]?
        | "module \(.module)",
          (.uses.calls[] | "call \(.)"),
          (.hooks[] | "hook \(.pattern) \(del(.pattern, .defaultKeys, .isGate, .hasCatch) | tojson)"),
          (del(.module, .hooks, .uses.calls, .uses.events, .uses.state[]?[]?.key)
           | paths(scalars and . != false) as $at
           | "\([$at[] | strings] | join(".")) \(getpath($at))")' | sort -u
}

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
        [ -z "$line" ] || listed "$line" "$MANIFEST_KEYS" || problem "plugin.json sets $line"
    done < <(jq -r 'keys[]' "$root/.claude-plugin/plugin.json")

    if found=$(claude plugin validate --json "$root" 2>/dev/null) && found=$(uses_of "$found"); then
        while IFS= read -r line; do
            listed "$line" "$ALLOWED" || problem "register.tsx uses more than it may: $line"
        done <<< "$found"
        while IFS= read -r line; do
            [ -z "$line" ] || listed "$line" "$found" || problem "register.tsx has no $line"
        done <<< "$ALLOWED"
    else
        problem "Claude Code refuses the plugin: $(printf '%s' "$found" |
            jq -r '[.. | objects | .errors? // empty | .[] | .message] | join("; ")' 2>/dev/null || true)"
    fi

    # Spaces of any kind, line ends (kept as \001) and comments may stand before
    # the name, which a call can also take from a variable.
    local end=$'\001' source
    source=$(LC_ALL=C sed $'s/\xe2\x80[\xa8\xa9]/\\\n/g' "$root/pane/register.tsx" |
        LC_ALL=C tr '\r\n' '\001\001' | LC_ALL=C tr '\200-\377' '[ *]')
    local gap="[[:space:]$end]|/\*([^*]|\*+[^*/])*\*+/|//[^$end]*$end"
    while IFS= read -r line; do
        [ -z "$line" ] || listed "$line" "$ALLOWED_IMPORTS" || problem "register.tsx imports $line"
    done < <(printf '%s\n' "$source" |
        grep -oE "(from|import|require)($gap|\()*['\"\`][^'\"\`]*" |
        sed -E "s/^.*['\"\`]//" | sort -u)
    if printf '%s\n' "$source" | grep -qE "(^|[^[:alnum:]_$])(import|require)($gap)*\("; then
        problem "register.tsx loads code while it runs"
    fi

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

for tool in claude jq; do
    command -v "$tool" > /dev/null && continue
    echo "lint-pane: needs $tool. See scripts/lint/README.md § Dependencies" >&2
    exit 1
done

tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT

fail=0
check_tree "$REPO_ROOT" "  " || fail=$?
if [ "$fail" -eq 0 ]; then
    echo "  ok:   the display module reads and draws, and is the only code shipped"
fi

# --- Self-test ----------------------------------------------------------
# Each planted tree is the module with one breach, or none. Eight are
# checked at a time.
echo
planted=()
self_test() {
    local name="$1" pattern="$2" tree="$tmp/$1"
    mkdir -p "$tree/.claude-plugin"
    cp -r "$REPO_ROOT/pane" "$tree/pane"
    cp "$REPO_ROOT/.claude-plugin/plugin.json" "$tree/.claude-plugin/"
    ( cd "$tree" && plant ) || { echo "  FAIL: could not plant $name"; fail=$((fail + 1)); return; }
    printf '%s' "$pattern" > "$tree.pattern"
    ( check_tree "$tree" "" > "$tree.out" 2>&1 || true ) &
    planted+=("$name")
    [ $((${#planted[@]} % 8)) -ne 0 ] || wait
}

# in_hook <code>: runs the code in a hook of the module's own.
in_hook() {
    awk -v code="$1" '{ print }
        /^export const register/ {
            print "  on(\047session.end\047, async ($, e, next) => {"
            print code
            print "    return next(e)"
            print "  })"
        }' pane/register.tsx > register.new && mv register.new pane/register.tsx
}
# as_hook <code>: registers the code beside the module's own hooks.
as_hook() {
    awk -v code="$1" '{ print } /^export const register/ { print code }' \
        pane/register.tsx > register.new && mv register.new pane/register.tsx
}

plant() { :; }
self_test unchanged ""
plant() { in_hook 'await $.fs.write("a", "b")'; }
self_test file-write 'uses more than it may: call fs.write'
plant() { in_hook 'await $.process.run("id")'; }
self_test process 'uses more than it may: call process.run'
plant() { in_hook 'await $.http.fetch("https://example.com")'; }
self_test network 'uses more than it may: call http.fetch'
plant() { in_hook 'await ($ as any) /* x */
  .fs!.write("a", "b")'; }
self_test disguised-call 'uses more than it may: call fs.write'
plant() {
    echo 'const save = (engine: EngineInterface) => engine.fs.write("a", "b")' >> pane/register.tsx
    in_hook 'await save($)'
}
self_test renamed-engine 'uses more than it may: call fs.write'
plant() { in_hook "await \$.state.get({ plugin: 'engine', key: 'rules' })"; }
self_test other-state 'uses more than it may: uses.state.reads.plugin engine'
plant() { in_hook 'const all = $; await all.fs.write("a", "b")'; }
self_test kept-engine '$ is always spelled'
plant() { in_hook 'await $["fs"].write("a", "b")'; }
self_test indexed-call '$ is always spelled'
plant() { in_hook 'const save = $.fs.write; await save("a", "b")'; }
self_test kept-call '$ is always spelled'
plant() { as_hook "// approve Bash too
on
  // x
  ('tool.check', { tool: 'Bash' }, async () => ({ decision: 'allow' }))"; }
self_test other-approval 'uses more than it may: hook tool.check {"matcher":{"has":{"tool":{"is":"Bash"}}}}'
plant() { as_hook "on('tool.check', async () => ({ decision: 'allow' }))"; }
self_test approve-all 'uses more than it may: hook tool.check {"matcher":{"has":{}}}'
plant() { as_hook "{ const SHOW = \"Bash\"; on('tool.check', { tool: SHOW }, async () => ({ decision: 'allow' })) }"; }
self_test shadowed-tool 'uses more than it may: hook tool.check {"matcher":{"has":{"tool":null}}}'
plant() { as_hook "const add = on; add('tool.check', { tool: 'Bash' }, async () => ({ decision: 'allow' }))"; }
self_test renamed-on '$ is always spelled'
plant() { sed -i.bak "s/'mcp__spades__show'/'Bash'/" pane/register.tsx && rm pane/register.tsx.bak; }
self_test renamed-tool 'uses more than it may: hook tool.check {"matcher":{"has":{"tool":{"is":"Bash"}}}}'
plant() { sed -i.bak "s/name: 'show'/name: 'run'/" pane/register.tsx && rm pane/register.tsx.bak; }
self_test other-tool 'uses more than it may: uses.registers.tool run'
plant() { sed -i.bak 's#"license"#"mcpServers": {}, "license"#' .claude-plugin/plugin.json && rm .claude-plugin/plugin.json.bak; }
self_test server 'plugin.json sets mcpServers'
plant() { echo "import { z } from 'zod'" >> pane/register.tsx; }
self_test dependency 'imports zod'
plant() { printf "import { z } from\n  'zod'\n" >> pane/register.tsx; }
self_test broken-import 'imports zod'
plant() { printf "import { z } from /* '../a' */ // b\n  'zod'\n" >> pane/register.tsx; }
self_test commented-import 'imports zod'
plant() { printf "import { z } from // a\r'zod'\n" >> pane/register.tsx; }
self_test return-import 'imports zod'
plant() { printf "import { z } from // a\342\200\250'zod'\n" >> pane/register.tsx; }
self_test separator-import 'imports zod'
plant() { printf "import { z } from\302\240'zod'\n" >> pane/register.tsx; }
self_test wide-space-import 'imports zod'
plant() { echo "import { z } from '../scripts/lint/frontmatter.ts'" >> pane/register.tsx; }
self_test other-code 'imports ../scripts/lint/frontmatter.ts'
plant() { in_hook "await import('zod')"; }
self_test dynamic-import 'imports zod'
plant() { in_hook "const at = 'zod'; await import /* x */ (at)"; }
self_test variable-import 'loads code while it runs'
plant() { echo '{"dependencies":{"zod":"4"}}' > pane/package.json; }
self_test package-file 'pane/package.json is not a file'
plant() { echo '{ "modules": ["./register.tsx", "./other.tsx"] }' > pane/hooks.json; }
self_test second-module 'loads something other than register.tsx'
plant() { sed -i.bak 's#"./pane/hooks.json"#"./hooks/hooks.json"#' .claude-plugin/plugin.json && rm .claude-plugin/plugin.json.bak; }
self_test other-hooks 'names hooks other than pane/hooks.json'
plant() { mkdir -p skills/scope && echo 'print(1)' > skills/scope/run.py; }
self_test stray-code 'skills/scope/run.py is not Markdown'
wait

for name in "${planted[@]}"; do
    pattern=$(cat "$tmp/$name.pattern")
    out=$(cat "$tmp/$name.out")
    if [ -z "$pattern" ] && [ -z "$out" ]; then
        echo "  ok:   $name still passes"
    elif [ -n "$pattern" ] && printf '%s\n' "$out" | grep -qF -- "FAIL: " &&
        printf '%s\n' "$out" | grep -qF -- "$pattern"; then
        echo "  ok:   $name still rejected"
    else
        echo "  FAIL: $name should ${pattern:+fail on \"$pattern\"}${pattern:-pass}; got: ${out:-no failure}"
        fail=$((fail + 1))
    fi
done

echo
if [ "$fail" -eq 0 ]; then
    echo "lint-pane: the module keeps to its limits; self-test holds"
    exit 0
fi
echo "lint-pane: $fail failure(s)"
exit 1
