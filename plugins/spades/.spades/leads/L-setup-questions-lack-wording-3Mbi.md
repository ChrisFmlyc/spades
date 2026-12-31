---
id: L-setup-questions-lack-wording-3Mbi
title: Setup gives no wording for its backend, SCM, project and document questions, and asks five document questions where one call holds four
project: spades-framework
type: enhancement
area: plugins/spades/skills/setup/SKILL.md:114-122 (Step 1), :165-180 (Step 3), :245-249 (Step 6), :441-467 (Step 16); plugins/spades/skills/setup/reference/backend-migration.md:15-20; plugins/spades/docs/FRAMEWORK.md:1134-1140 (§ Asking the Human → Decisions and composition)
effort: small
confidence: high
status: open
created: 2026-12-31
discovered_while: P-multi-agent-instructions-in-setup-mpE2
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/177
linear_issue_id:
---

## What
`/spades:setup` asks one question at each of its choice steps and one for each project document. Steps 2, 4 and 5 give the question's words (skills/setup/SKILL.md:150-151, :198-199, :225-226). The others say "Ask" and list the options only:

- Step 1, backend (:116-122).
- Step 3, SCM (:171-180).
- Step 6, active project (:245-249).
- Step 16, project documents, whose item 3 reads "Otherwise ask" with two options (:463-467).
- The migration question of `reference/backend-migration.md` ("Offer these as a question in either direction", :15-20).

Step 16 covers five documents (:441-452) and asks about each one that is missing or unfilled, so a first run has five questions open together. `docs/FRAMEWORK.md § Asking the Human` puts decisions that are open at the same point in one call of up to four questions (:1137-1138). The step does not say whether its questions go one call each or as four and one.

The step numbers are the branch's. On main at b4f8139 the same text is in Steps 1, 3, 6 and 15.

## Why it matters
Each agent writes its own question. In the practice runs of 2026-12-31, fresh-context subagents that followed the same text each put the backend, SCM and project questions in their own words, and the text left open how five document questions fit calls of four. The human sees a different setup from run to run, and a loosely worded question can hide what the choice records. The cost is consistency: no run recorded a wrong value.

## Suggested action
Give Steps 1, 3, 6 and 16 and the migration question their wording, in the form Steps 2, 4 and 5 use. Say in Step 16 how its questions share calls, for example the first four documents in one call and `REVIEW.md`, whose question also covers CodeRabbit, in its own.

## Sightings
- 2026-12-31 — while P-multi-agent-instructions-in-setup-mpE2; context: setup-practice-2026-12-31/unworded-questions (also covers the five-questions half of setup-practice-2026-12-31/scaffold-empty-dirs, the same practice runs); evidence: Task 4's practice runs of the setup skill in throwaway repositories (three passes, fresh-context subagents on scripted answers; Plan audit trail, 2026-12-31), as the coordinator reported them, the subagents' own reports not being kept as files; checked by worker-leads by reading plugins/spades/skills/setup/SKILL.md:116-122, :150-151, :171-180, :198-199, :225-226, :245-249, :441-467, reference/backend-migration.md:15-20 and docs/FRAMEWORK.md:1134-1140 at this revision, and by `git diff b4f8139 HEAD` over the skill, which shows that this Plan changed step numbers only in those passages; branch: feat/setup-records-multi-agent-instructions; revision: f53d6465f330625c642faf7440732bdb05c449ed.

## History
- 2026-12-31 — GitHub mirror created: issue #177 (https://github.com/ChrisFmlyc/spades/issues/177), labels spades:lead + enhancement (both already in the repo); verified by read-back of title, OPEN state, labels and body (body identical to the one sent, Lead ID and context key present); searches before the create, by Lead ID and by subject, found no earlier issue, and the search by Lead ID after it returns #177 alone; worker-leads in the Evaluate completion check of P-multi-agent-instructions-in-setup-mpE2, mirror operations run in-worker, dispatch mode degraded (the caller asked for no further delegation).
