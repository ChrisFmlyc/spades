---
id: L-close-keeps-worktree-without-carry-over-line-R3Co
title: Close keeps a shipped Scope's worktree when its leftover records are already on the default branch but no carry-over line names them
project: spades-framework
type: enhancement
area: plugins/spades/skills/close/SKILL.md:175-179 (B2); plugins/spades/docs/FRAMEWORK.md:1992-2000 (§ Removing shipped worktrees, step 5), :2112-2128 (§ The carry-over line)
effort: small
confidence: medium
status: open
created: 2026-12-26
discovered_while: P-ask-before-closing-a-promoted-lead-vfwj
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/172
linear_issue_id:
---

## What
After a Scope ships, its worktree often still holds uncommitted copies of the Scope and Plan records. The cleanup clears a copy only when a carry-over line on the Scope names the file with its hash. Close writes that line in step B2, and only for the files it has just transferred.

When the records are already on the default branch, Close transfers nothing and writes no line. If no earlier line names those files, the cleanup cannot tell that they are leftovers, so it keeps the worktree. Running Close again gives the same answer.

This was seen in one practice run. `/spades:close S-<slug>` rolled up a Scope whose Plan had already been recorded as shipped, with no carry-over line. The report kept the worktree over two files and said that every uncommitted line in them was on the default branch.

Close has written the line on every transfer since 6.20.0. The case is therefore limited to a Plan closed by an older release, and to records that reached the default branch by a route other than Close.

## Why it matters
Nothing is lost, and the report prints the command that clears the two files. The person still has to clean up by hand a worktree that SPADES means to remove.

## Suggested action
In B2, also write the carry-over line for an uncommitted record in the source worktree when the fresh copy already holds everything that is uncommitted in it. The cleanup rule can then stay as it is.

## Sightings
- 2026-12-26 — while P-ask-before-closing-a-promoted-lead-vfwj; context: P-ask-before-closing-a-promoted-lead-vfwj/evaluate-1; evidence: one practice run of a Scope rolled up directly, whose earlier Plan close was set up without a carry-over line; its report lists the Scope and Plan records as "Not a leftover … the Scope has no record of it being carried over"; re-checked by reading the lines in `area:`; `.spades/plans/P-remove-shipped-worktrees-kSQt.md:43` already accepts that work closed before 6.20.0 is normally kept; branch: feat/ask-to-close-the-lead-when-its-work-ships; revision: e6e14becf0cd1052772369d8daf052ec654b295f.

## History
- 2026-12-26 — GitHub mirror created: issue #172 (https://github.com/ChrisFmlyc/spades/issues/172), labels spades:lead + enhancement (both already in the repo); verified by read-back of title, OPEN state, labels and body (body identical to the one sent, Lead ID and context key present); searches before the create, by Lead ID and by subject, found no earlier issue; worker-leads in the Evaluate completion of P-ask-before-closing-a-promoted-lead-vfwj, mirror operations run in-worker, dispatch mode degraded.
