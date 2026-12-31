---
id: L-setup-scaffold-folders-untracked-fTEj
title: Setup scaffolds empty .spades/ folders, which git does not track, so a clone of the repository lacks them
project: spades-framework
type: bug
area: plugins/spades/skills/setup/SKILL.md:395-398 (Step 13 — Scaffold `.spades/`)
effort: trivial
confidence: medium
status: open
created: 2026-12-31
discovered_while: P-multi-agent-instructions-in-setup-mpE2
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/180
linear_issue_id:
---

## What
Step 13 of `/spades:setup` (Step 12 on main at b4f8139, same text) creates `projects/`, `objectives/`, `scopes/`, `plans/`, `quick/`, `learnings/`, `reviews/` and `leads/` under `.spades/`, "when missing, empty" (skills/setup/SKILL.md:397-398). Git records files, so an empty folder is in no commit.

In a practice repository after setup, seven of the eight folders were empty (`projects/` held the seeded project record), and `git status --untracked-files=all` listed `.spades/config` and `.spades/version` as the only new paths under `.spades/`. A clone of that repository, and the worktree `/repo:newbranch` makes for the next piece of work, have none of the seven.

## Why it matters
The scaffold reaches only the checkout that setup ran in. Nothing is known to fail without the folders: `/spades:leads` creates its folder when it writes (skills/leads/SKILL.md:35), a search of `skills/`, `docs/` and `scripts/` for `ls`, `[ -d` and `find` on those folders found no command, and the other skills were not run on a clone. So the step either does nothing useful, or hides a missing-folder case that shows only on a fresh clone.

## Suggested action
Decide which holds. If no skill needs the folders ahead of its first write, remove the step and have each skill create its folder when it writes, as Leads does. If one does, have the step put a tracked placeholder file in each folder.

## Sightings
- 2026-12-31 — while P-multi-agent-instructions-in-setup-mpE2; context: setup-practice-2026-12-31/scaffold-empty-dirs (the scaffold half; the five-questions half is in L-setup-questions-lack-wording-3Mbi); evidence: Task 4's practice runs of the setup skill in throwaway repositories (Plan audit trail, 2026-12-31), as the coordinator reported them; checked by worker-leads in the pass 3, run 1 repository with `find .spades -type d -empty` (seven folders) and `git status --porcelain --untracked-files=all` (`.gitignore`, `.spades/config`, `.spades/version`, `AGENTS.md`), by reading plugins/spades/skills/setup/SKILL.md:395-398 at this revision and Step 12 on main at b4f8139, and by `grep` over plugins/spades/skills, docs and scripts for shell reads of those folders (none) and for "create … when writing" (skills/leads/SKILL.md:35 only); branch: feat/setup-records-multi-agent-instructions; revision: f53d6465f330625c642faf7440732bdb05c449ed.

## History
- 2026-12-31 — GitHub mirror created: issue #180 (https://github.com/ChrisFmlyc/spades/issues/180), labels spades:lead + bug (both already in the repo); verified by read-back of title, OPEN state, labels and body (body identical to the one sent, Lead ID and context key present); searches before the create, by Lead ID and by subject, found no earlier issue, and the search by Lead ID after it returns #180 alone; worker-leads in the Evaluate completion check of P-multi-agent-instructions-in-setup-mpE2, mirror operations run in-worker, dispatch mode degraded (the caller asked for no further delegation).
