#!/usr/bin/env bash
# Builds the eval fixture repository in the current directory.
#
# `claude plugin eval --scaffold` runs a case's scaffold.sh in the
# throwaway directory the test agent starts in, and scaffold.sh calls
# this script with one variant:
#
#   default       the greeter project with SPADES set up, one Scope and
#                 one draft Plan, committed on main
#   no-setup      the same project with no .spades/ directory
#   planted-diff  default, plus branch fix/spanish-greeting whose one
#                 commit adds the Spanish greeting, tidies a comment and
#                 reads the language from the wrong argument; the diff
#                 is written to review-input/change.diff
#   evaluating    default, plus a PATTERNS.md with a Verification
#                 section, and branch feat/add-spanish-greeting on which
#                 the Plan is delivered and waiting for evaluation
set -euo pipefail

variant="${1:?usage: build.sh default|no-setup|planted-diff|evaluating}"
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

git_as_fixture() {
  git -c user.name="SPADES eval fixture" -c user.email="eval@example.org" \
      -c commit.gpgsign=false "$@"
}

# Rewrites <file>, replacing each line equal to <line> with <text>.
replace_line() { # <file> <line> <text>
  local line out=""
  while IFS= read -r line || [ -n "$line" ]; do
    [ "$line" = "$2" ] && line="$3"
    out+="$line"$'\n'
  done < "$1"
  printf '%s' "$out" > "$1"
}

cp -R "$here/repo/." .

case "$variant" in
  default|planted-diff) ;;
  no-setup) rm -rf .spades ;;
  evaluating) cp "$here/patterns.md" PATTERNS.md ;;
  *) echo "build.sh: unknown variant: $variant" >&2; exit 2 ;;
esac

git init -q -b main .
git add -A
git_as_fixture commit -q -m "chore: greeter project"

if [ "$variant" = planted-diff ]; then
  git checkout -q -b fix/spanish-greeting
  git apply "$here/planted.diff"
  git add -A
  git_as_fixture commit -q -m "feat(greet): add Spanish greeting"
  mkdir -p review-input
  git diff main..fix/spanish-greeting > review-input/change.diff
fi

if [ "$variant" = evaluating ]; then
  base="$(git rev-parse HEAD)"
  plan=.spades/plans/P-add-spanish-greeting-Ab3d.md
  scope=.spades/scopes/S-add-spanish-greeting.md
  git checkout -q -b feat/add-spanish-greeting
  git apply "$here/delivered.diff"
  git add -A
  git_as_fixture commit -q -m "feat(greet): add Spanish greeting"
  delivered="$(git rev-parse --short HEAD)"
  replace_line "$plan" "status: draft" "status: evaluating"
  replace_line "$plan" "delivery: undecided" "delivery: ai"
  {
    echo "- 2026-12-18: Approved by human — routing: ai. Notes: none."
    echo "- 2026-12-18: Deliver phase started — routing: ai, branch: feat/add-spanish-greeting."
    echo "- 2026-12-18: Deliver phase complete — routing: ai. Tasks completed: 3. Commits: $delivered."
    echo "- 2026-12-18: Plan ready for evaluation — routing: ai."
  } >> "$plan"
  replace_line "$scope" "status: planning" "status: evaluating"
  replace_line "$scope" "branch: feat/add-spanish-greeting" \
    "branch: feat/add-spanish-greeting"$'\n'"base_commit: $base"
  {
    echo "- 2026-12-18: Plan P-add-spanish-greeting-Ab3d approved by human — routing: ai."
    echo "- 2026-12-18: Delivery established — branch: feat/add-spanish-greeting, base: $base."
  } >> "$scope"
  git add -A
  git_as_fixture commit -q -m "chore(spades): record delivery of P-add-spanish-greeting-Ab3d"
fi
