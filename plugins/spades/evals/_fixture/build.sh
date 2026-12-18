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
set -euo pipefail

variant="${1:?usage: build.sh default|no-setup|planted-diff}"
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

git_as_fixture() {
  git -c user.name="SPADES eval fixture" -c user.email="eval@example.org" \
      -c commit.gpgsign=false "$@"
}

cp -R "$here/repo/." .

case "$variant" in
  default|planted-diff) ;;
  no-setup) rm -rf .spades ;;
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
