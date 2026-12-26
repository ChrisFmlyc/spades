---
id: L-github-optional-check-blocks-finished-YzqP
title: On GitHub the loop merges a PR over a failing optional check, then its finished gate can never pass
project: spades-framework
type: bug
area: plugins/spades/skills/loop/reference/finish-checks.md:423,485-496,547-549 (§ FINISHED, assertion 2, GitHub); plugins/spades/skills/loop/reference/merge.md:164-170 (§ 3. Merge assertions, GitHub); plugins/spades/skills/loop/SKILL.md:402 (Pause 27)
effort: small
confidence: medium
status: open
created: 2026-12-26
discovered_while: P-remove-shipped-worktrees-kSQt
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/165
linear_issue_id:
---

## What
Two steps of the loop disagree about a failing check that the branch does not require:

- **Before the merge**, Stage 8 accepts `mergeStateStatus: UNSTABLE`, "only non-required checks failing" (skills/loop/reference/merge.md:166), and merges without asking.
- **At the end**, assertion 2 of the finished gate counts every failed check run on the merge commit, required or not (skills/loop/reference/finish-checks.md:485-496, :547-549), and stops at Pause 27.

When that check also runs on the default branch and fails there, every later `/spades:loop` run on the Scope stops at the same pause. A re-run of the check clears it only if the check then passes. A fix merged later does not, because the gate reads the original merge commit.

GitLab has no such gap: its Stage 8 pauses on a failed pipeline or bot status, and the finished gate honours the approval given there (Pause 28).

## Why it matters
The work has shipped and its records are closed, but the loop never prints FINISHED. From plugin 6.20.0 the loop also removes a Scope's worktrees only after that gate passes, so they stay on disk. Running `/spades:close P-<id>` by hand attempts that removal and reports each worktree it keeps, with the reason. The outcome depends on the cleanup's safeguards: a worktree stays when, for example, it holds an ignored file that exists nowhere else, or the installed `/repo:sync` has no `--remove`. The pause does not name this command.

Found by reading the text, not seen in a run: this repository's last 100 workflow runs on `main` all passed. A repository with an optional check that often fails on its default branch would meet it on every Scope.

## Suggested action
Make the GitHub half of assertion 2 agree with Stage 8: a failed check that the branch does not require passes, and the FINISHED block names it. A failed required check stays Pause 27, and that pause names `/spades:close P-<id>` as the command that attempts the removal.

## Sightings
- 2026-12-26 — while P-remove-shipped-worktrees-kSQt, the completion check after its evaluation; context: P-remove-shipped-worktrees-kSQt/evaluation-1; evidence: plugins/spades/skills/loop/reference/merge.md:164-170 against plugins/spades/skills/loop/reference/finish-checks.md:423,434,485-496,547-549, with the same text at 6fa3522 on `main` (merge.md:166; finish-checks.md:423,434,543), so it predates this Plan; hand route read at plugins/spades/skills/close/SKILL.md § Step 0 and § B7; branch: feat/remove-worktrees-once-their-work-has-shipped; revision: 188bc30b8e78189ca2e08b2f0f9498a93ecaa09d.

## History
- 2026-12-26 — GitHub mirror created: issue #165 (https://github.com/ChrisFmlyc/spades/issues/165), labels spades:lead + bug (both already in the repo); result verified by read-back of title, OPEN state, labels and body (body identical to the one sent, Lead ID and context key present); searches before the create, by Lead ID and by subject, found no earlier issue; worker-leads completion check for Evaluate, dispatch mode degraded (mirror operations run in-worker).
- 2026-12-26 — GitHub mirror synced: body of issue #165 updated to this record's § Why it matters and § Suggested action as reworded in 038da53; result verified by read-back (body identical to the one sent, Lead ID and context key present; title, OPEN state and labels unchanged; no comment added, because there is no new sighting); worker-leads in the bot review round on PR #166, dispatch mode degraded (mirror operations run in-worker).
