---
id: L-ship-finished-scope-never-reaches-default-branch-6ev9
title: A Scope that Ship finishes is recorded as done only on its own branch, and no step brings that record to the default branch
project: spades-framework
type: bug
area: plugins/spades/skills/ship/SKILL.md:181-184,189-204 (Steps 4 and 5); plugins/spades/docs/FRAMEWORK.md:2104-2109 (§ Carry-Forward → Phase handoffs), :2704-2707 (§ Evaluation and publication), :1935-1939 (§ Removing shipped worktrees, step 1); plugins/spades/skills/close/SKILL.md:103
effort: medium
confidence: high
status: open
created: 2026-12-26
discovered_while: P-ask-before-closing-a-promoted-lead-vfwj
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/171
linear_issue_id:
---

## What
On GitHub or GitLab, Ship finishes a Scope itself when the last Plan is an artefact or an action. Step 4 marks the Scope `done`, closes the Lead behind it, and commits both on the Scope's own branch. § Phase handoffs pushes that commit only when Ship pushed the work, and for an artefact or an action Ship pushes nothing. Nothing after that brings the commit to the default branch:

- Ship's closing report (Step 5) has no line for the commit or for the branch that holds it.
- § Evaluation and publication tells Ship to record these records' next commit handoff. No step in Ship does that.
- `/spades:close S-<slug>` stops on a Scope that already reads `done`.
- When the Scope's code Plans merged earlier, that branch's PR has merged too, so it cannot carry the commit.

The Lead's public issue is closed just before the commit.

## Why it matters
The default branch is the authority for a finished Scope, and it goes on showing the Scope as unfinished and the Lead as `open` or `promoted`, while the Lead's issue is closed. Someone working from another clone sees unfinished work. The Scope's worktree is also kept: the cleanup says it waits for the records to reach the default branch, and nothing says how to get them there.

Nothing is lost while the branch exists. If someone deletes it, the only record that the Scope finished goes with it.

The Scope record had this problem before 6.21.0, when Ship did not commit it at all. The closed Lead is new in 6.21.0.

## Suggested action
Have Ship finish such a Scope through a bookkeeping PR, or MR on GitLab, as Close does for merged code (skills/close/SKILL.md B2 to B5). That also covers a branch whose PR has already merged, because the record goes on a new branch.

A smaller step is to name the commit and its branch in Step 5, with the commands that open a PR for it.

## Sightings
- 2026-12-26 — while P-ask-before-closing-a-promoted-lead-vfwj; context: P-ask-before-closing-a-promoted-lead-vfwj/evaluate-1; evidence: the diff review's unconfirmed entry U1 on the Plan's audit trail (`review-diff` over 29603ab..95e3704) and U2 over 6332a41..29603ab; three practice runs of an artefact Scope on GitHub, each of which ended with the finished records committed on the Scope's branch and no such branch on the remote; re-checked by reading the lines in `area:`; for the older behaviour, plugins/spades/skills/ship/SKILL.md Step 4 at 6332a41; branch: feat/ask-to-close-the-lead-when-its-work-ships; revision: e6e14becf0cd1052772369d8daf052ec654b295f.

## History
- 2026-12-26 — GitHub mirror created: issue #171 (https://github.com/ChrisFmlyc/spades/issues/171), labels spades:lead + bug (both already in the repo); verified by read-back of title, OPEN state, labels and body (body identical to the one sent, Lead ID and context key present); searches before the create, by Lead ID and by subject, found no earlier issue; worker-leads in the Evaluate completion of P-ask-before-closing-a-promoted-lead-vfwj, mirror operations run in-worker, dispatch mode degraded.
