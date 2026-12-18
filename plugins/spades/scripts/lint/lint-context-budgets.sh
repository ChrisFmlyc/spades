#!/usr/bin/env bash
set -euo pipefail

# SPADES Framework — context budget lint
#
# A session pays for every line an agent loads. This lint keeps what
# loads without being asked for inside a stated size: each skill's
# SKILL.md, each skill's description, and the block /spades:setup
# writes into a consumer repo's AGENTS.md. A skill meets its line
# limit by moving text to a reference file, so the lint also checks
# that every reference file is reachable from its SKILL.md.
#
# The limits are stated here and nowhere else.

SKILL_MAX_LINES=500          # lines in a skills/*/SKILL.md
DESCRIPTION_MAX_CHARS=500    # characters in a description, whitespace collapsed
BLOCK_MAX_BYTES=6144         # bytes of the consumer AGENTS.md block

# Checks, for the plugin tree:
#   1. every skills/*/SKILL.md is at most SKILL_MAX_LINES lines
#   2. every skill's `description:` is at most DESCRIPTION_MAX_CHARS
#      characters once runs of whitespace are collapsed to one space
#   3. every file under skills/*/reference/, at any depth, is the
#      destination of an inline link `[text](reference/<path>)` in
#      that skill's SKILL.md. A link inside a fenced code block or an
#      HTML comment reaches nothing and does not count. A leading
#      `./`, a `#fragment` and a link title are read past.
#   4. the block in skills/setup/reference/agents-md-block.md is at
#      most BLOCK_MAX_BYTES bytes. The block is what /spades:setup
#      Step 14 copies: the lines between the opening ```markdown
#      fence and the last closing fence.
#
# A self-test runs on every invocation: the planted trees under
# tests/fixtures/context-budgets/ must still pass or fail as named.
#
# Exit codes:
#   0  the plugin tree is within every budget; the self-test holds
#   1  a budget is exceeded, a reference file is unlinked, or the
#      self-test no longer behaves
#   2  repo structure unexpected (no skills/ directory)

export LC_ALL=C.UTF-8

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
PARSER="$REPO_ROOT/scripts/lint/frontmatter.ts"
FIXTURE_DIR="$REPO_ROOT/tests/fixtures/context-budgets"

# Print the bytes of the consumer block in file $1; fail when the file
# has no opening ```markdown fence or no closing fence after it.
block_bytes() {
    awk '
        !open && /^```markdown[[:space:]]*$/ { open = 1; next }
        open { line[++n] = $0; if ($0 ~ /^```[[:space:]]*$/) last = n }
        END {
            if (!open || !last) exit 1
            for (i = 1; i < last; i++) print line[i]
        }
    ' "$1" > "$tmp/block" || return 1
    wc -c < "$tmp/block" | tr -d '[:space:]'
}

# Print the destination of each inline link in the Markdown file $1,
# one per line, as a path relative to the file: a leading `./`, a
# `#fragment` and a link title are dropped. Text inside a fenced code
# block or an HTML comment is example text, so its links are left out.
link_destinations() {
    awk '
        # The run of backticks or tildes that opens a fence on line s,
        # or "" when s opens none.
        function fence_run(s) {
            sub(/^ ? ? ?/, "", s)
            if (!match(s, /^(```+|~~~+)/)) return ""
            if (s ~ /^`/ && index(substr(s, RLENGTH + 1), "`")) return ""
            return substr(s, 1, RLENGTH)
        }
        {
            line = $0
            if (fence != "") {
                run = fence_run(line)
                sub(/^ ? ? ?[`~]+[ \t]*/, "", line)
                if (line == "" && index(run, fence) == 1) fence = ""
                next
            }
            if (!comment && (fence = fence_run(line)) != "") next
            text = ""
            while (line != "") {
                if (comment) {
                    at = index(line, "-->")
                    if (!at) break
                    line = substr(line, at + 3)
                    comment = 0
                } else if (at = index(line, "<!--")) {
                    text = text substr(line, 1, at - 1)
                    line = substr(line, at + 4)
                    comment = 1
                } else {
                    text = text line
                    break
                }
            }
            while (at = index(text, "](")) {
                text = substr(text, at + 2)
                sub(/^[ \t]+/, "", text)
                dest = ""
                if (text ~ /^</) {
                    at = index(text, ">")
                    if (!at) continue
                    dest = substr(text, 2, at - 2)
                    text = substr(text, at + 1)
                } else {
                    # The destination runs to a space or to the ")"
                    # that closes the link; a "(" inside it pairs
                    # with a ")" inside it, and "\" keeps the
                    # punctuation mark after it as plain text.
                    depth = 0
                    for (i = 1; i <= length(text); i++) {
                        c = substr(text, i, 1)
                        if (c == "\\" && substr(text, i + 1, 1) ~ /[[:punct:]]/) {
                            c = substr(text, ++i, 1)
                        } else if (c == " " || c == "\t") {
                            break
                        } else if (c == "(") {
                            depth++
                        } else if (c == ")") {
                            if (depth == 0) break
                            depth--
                        }
                        dest = dest c
                    }
                    text = substr(text, i)
                    if (depth != 0) continue
                }
                # A link ends with ")" after an optional title.
                sub(/^[ \t]+/, "", text)
                if (text !~ /^("[^"]*"|\047[^\047]*\047|\([^()]*\))?[ \t]*\)/) continue
                sub(/#.*$/, "", dest)
                while (sub(/^\.\//, "", dest)) continue
                if (dest != "") print dest
            }
        }
    ' "$1"
}

# Check the plugin tree at $1. Print one line per failure, prefixed
# with $2, and return the number of failures as the exit status.
check_tree() {
    local root="$1" indent="$2" bad=0 skill_md name lines desc chars links ref block
    for skill_md in "$root"/skills/*/SKILL.md; do
        [ -f "$skill_md" ] || continue
        name="$(basename "$(dirname "$skill_md")")"

        lines=$(wc -l < "$skill_md" | tr -d '[:space:]')
        if [ "$lines" -gt "$SKILL_MAX_LINES" ]; then
            echo "${indent}FAIL: skills/$name/SKILL.md is $lines lines (limit $SKILL_MAX_LINES)"
            bad=$((bad + 1))
        fi

        if desc=$(node "$PARSER" "$skill_md" --require description --print 2>/dev/null); then
            desc=$(printf '%s\n' "$desc" | sed -n 's/^description=//p' | tr -s '[:space:]' ' ' | sed 's/^ //; s/ $//')
            chars=$(printf '%s' "$desc" | wc -m | tr -d '[:space:]')
            if [ "$chars" -gt "$DESCRIPTION_MAX_CHARS" ]; then
                echo "${indent}FAIL: skills/$name description is $chars characters (limit $DESCRIPTION_MAX_CHARS)"
                bad=$((bad + 1))
            fi
        else
            echo "${indent}FAIL: skills/$name/SKILL.md has no readable description"
            bad=$((bad + 1))
        fi

        if [ -d "$root/skills/$name/reference" ]; then
            links=$(link_destinations "$skill_md")
            while IFS= read -r ref; do
                ref="${ref#"$root/skills/$name/"}"
                if ! grep -qxF -- "$ref" <<< "$links"; then
                    echo "${indent}FAIL: skills/$name/$ref is not linked from skills/$name/SKILL.md"
                    bad=$((bad + 1))
                fi
            done < <(find "$root/skills/$name/reference" -type f | sort)
        fi
    done

    block="$root/skills/setup/reference/agents-md-block.md"
    if [ ! -f "$block" ]; then
        echo "${indent}FAIL: skills/setup/reference/agents-md-block.md is missing"
        bad=$((bad + 1))
    elif ! lines=$(block_bytes "$block"); then
        echo "${indent}FAIL: skills/setup/reference/agents-md-block.md has no fenced block"
        bad=$((bad + 1))
    elif [ "$lines" -gt "$BLOCK_MAX_BYTES" ]; then
        echo "${indent}FAIL: the consumer AGENTS.md block is $lines bytes (limit $BLOCK_MAX_BYTES)"
        bad=$((bad + 1))
    fi
    return "$bad"
}

if [ ! -d "$REPO_ROOT/skills" ]; then
    echo "lint-context-budgets: no skills directory at $REPO_ROOT/skills" >&2
    exit 2
fi

tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT

fail=0
check_tree "$REPO_ROOT" "  " || fail=$?
checked=$(find "$REPO_ROOT/skills" -mindepth 2 -maxdepth 2 -name SKILL.md | wc -l | tr -d '[:space:]')
if [ "$fail" -eq 0 ]; then
    echo "  ok:   $checked skill(s) and the consumer block are within budget"
fi

# --- Self-test ----------------------------------------------------------
# Each planted tree breaks exactly one rule, or none.
echo
self_test() {
    local fixture="$1" expect="$2" pattern="${3:-}" out rc=0
    if [ ! -d "$FIXTURE_DIR/$fixture" ]; then
        echo "  FAIL: fixture missing: $fixture"
        fail=$((fail + 1))
        return
    fi
    out=$(check_tree "$FIXTURE_DIR/$fixture" "") || rc=$?
    if [ "$expect" = pass ] && [ "$rc" -eq 0 ]; then
        echo "  ok:   $fixture still passes"
    elif [ "$expect" = fail ] && [ "$rc" -eq 1 ] && printf '%s\n' "$out" | grep -q -- "$pattern"; then
        echo "  ok:   $fixture still rejected"
    else
        echo "  FAIL: $fixture should $expect${pattern:+ on \"$pattern\"}; $rc failure(s): ${out:-none}"
        fail=$((fail + 1))
    fi
}

self_test good pass
self_test at-limit pass
self_test long-skill fail "SKILL.md is 501 lines"
self_test long-description fail "description is 501 characters"
self_test unlinked-reference fail "reference/orphan.md is not linked"
self_test nested-reference fail "reference/deep/orphan.md is not linked"
self_test fenced-reference fail "reference/orphan.md is not linked"
self_test commented-reference fail "reference/orphan.md is not linked"
self_test big-block fail "block is 6145 bytes"
self_test no-fence fail "has no fenced block"

echo
if [ "$fail" -eq 0 ]; then
    echo "lint-context-budgets: within budget; self-test holds"
    exit 0
fi
echo "lint-context-budgets: $fail failure(s)"
exit 1
