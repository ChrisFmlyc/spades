---
id: L-local-lint-fails-abandoned-scope-XpLY
title: The local frontmatter lint fails an abandoned Scope and passes a rejected one
project: spades-framework
type: testing
area: plugins/spades/scripts/lint/frontmatter.ts:206 (SCOPE_ENUMS); plugins/spades/docs/FRAMEWORK.md:499,1713,1721 (Scope schema; § Terminal states)
effort: trivial
confidence: high
status: open
created: 2026-12-26
discovered_while: P-remove-shipped-worktrees-kSQt
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/168
linear_issue_id:
---

## What
`docs/FRAMEWORK.md` gives a Scope the final states `done` and `abandoned` (:499), and keeps `rejected` for Plans only (:1713). The lint's list for a Scope has `rejected` and not `abandoned` (scripts/lint/frontmatter.ts:206), although the comment above it says the two must match.

A copy of the `good-scope.md` fixture with only its status changed, run through the validator on Node 22:

- `status: abandoned` fails: "invalid 'status' value 'abandoned'", exit 1.
- `status: rejected` passes, exit 0.

No fixture covers either value. The lint also reports a Project's `status:` as an unrecognised field, though the framework defines it (:386); that is a warning and fails nothing.

## Why it matters
`/spades:close S-<slug> --abandon "<reason>"` writes `status: abandoned`. In this repository the CI job "local-mode artefact schema" would then fail on the bookkeeping pull request and, once that is merged, on every later one. No Scope here has that status today. The lint reads only this plugin's own `.spades/` records, so other repositories are not affected.

## Suggested action
Replace `rejected` with `abandoned` in the Scope list, and add a fixture for each value: one that passes and one that fails. Add `status` to the Project fields with the framework's three values.

## Sightings
- 2026-12-26 — while P-remove-shipped-worktrees-kSQt, the bot review round on PR #166; context: P-remove-shipped-worktrees-kSQt/bot-review-1; evidence: plugins/spades/scripts/lint/frontmatter.ts:206 against plugins/spades/docs/FRAMEWORK.md:386,499,1713,1721; validator runs on scratch copies of tests/fixtures/local-frontmatter/good-scope.md and good-project.md, with the validator from this revision and, for `abandoned`, from 6fa3522 on `main`, which fails the same way, so it predates this Plan; branch: feat/remove-worktrees-once-their-work-has-shipped; revision: 76aac85b30c893c2ef2aad62cdc713501811a22f.

## History
- 2026-12-26 — GitHub mirror created: issue #168 (https://github.com/ChrisFmlyc/spades/issues/168), labels spades:lead + testing (both already in the repo); result verified by read-back of title, OPEN state, labels and body (body identical to the one sent, Lead ID and context key present); searches before the create, by Lead ID and by subject, found no earlier issue; worker-leads in the bot review round on PR #166, dispatch mode degraded (mirror operations run in-worker).
