---
id: L-linear-to-local-migration-existing-files-C3L0
title: Setup's Linear-to-local migration writes each record as a local file and does not say what happens to a file that already exists
project: spades-framework
type: bug
area: plugins/spades/skills/setup/reference/backend-migration.md:68-73 (§ Direction B — `linear → local`); plugins/spades/skills/setup/SKILL.md:118-122 (Step 1)
effort: small
confidence: medium
status: open
created: 2026-12-31
discovered_while: P-multi-agent-instructions-in-setup-mpE2
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/181
linear_issue_id:
---

## What
§ Direction B of `reference/backend-migration.md` is four lines: walk the bound Linear Project, its top-level Issues for Scopes and their sub-Issues for Plans, "and write each as a local file, preserving `linear_issue_id`" (:70-73). With `backend: linear` the local Markdown files are the canonical records and Linear is their mirror (skills/setup/SKILL.md:118-122), so on a switch back most records already have a local file. The section does not say whether the walk overwrites that file, leaves it, or compares the two. Direction A says how a record is matched and what a match does (:24-29).

The section also does not say how the walk tells a Scope's issue from another top-level issue in that Project, such as a Lead's mirror (skills/leads/SKILL.md:156). That is this worker's reading of the text and was not checked against a Linear workspace.

The text is the same on main at b4f8139; this Plan changed step numbers elsewhere in the file.

## Why it matters
An agent that overwrites replaces the canonical local record with Linear's copy, which can be older than the file or edited by hand in Linear. Git keeps the committed version; local text that was not committed is lost. A SkillSpector scan raised this as a low-severity finding, its own review confirmed it at a confidence of 0.6, and no run of Direction B has been made, so how an agent reads the four lines is not known.

## Suggested action
Before a write, match each Linear record to a local file by `linear_issue_id` or `linear_project_id`. Leave an identical file as it is. For one that differs, show both and ask which stands. Write a new file only for a record that has none, and say which issues of the Project the walk takes as Scopes.

## Sightings
- 2026-12-31 — while P-multi-agent-instructions-in-setup-mpE2; context: skillspector-2026-12-31/backend-migration-direction-b; evidence: SkillSpector 2.12.0 full scan of plugins/spades/skills/setup/ at this revision (Task 6, Plan audit trail, 2026-12-31): finding SQP-2, LOW, reference/backend-migration.md:70–73, confidence 60%, `llm_review_outcome=confirmed` at 0.6; checked by worker-leads by reading the scan's report, reference/backend-migration.md:1-85 and SKILL.md:118-122 at this revision, and by `git diff b4f8139 HEAD` over the reference, which shows three step-number changes and none in :68-73; branch: feat/setup-records-multi-agent-instructions; revision: f53d6465f330625c642faf7440732bdb05c449ed.

## History
- 2026-12-31 — GitHub mirror created: issue #181 (https://github.com/ChrisFmlyc/spades/issues/181), labels spades:lead + bug (both already in the repo); verified by read-back of title, OPEN state, labels and body (body identical to the one sent, Lead ID and context key present); searches before the create, by Lead ID and by subject, found no earlier issue, and the search by Lead ID after it returns #181 alone; worker-leads in the Evaluate completion check of P-multi-agent-instructions-in-setup-mpE2, mirror operations run in-worker, dispatch mode degraded (the caller asked for no further delegation).
