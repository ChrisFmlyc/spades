---
id: L-setup-diff-and-confirm-step-gaps-J0ol
title: Setup's diff-and-confirm step names no next step for a refresh, has no line for the Leads switch, and promises no writes after writing its scratch file
project: spades-framework
type: bug
area: plugins/spades/skills/setup/SKILL.md:283-332 (Step 8 — Diff and confirm), :32, :84-89 (Pre-Flight 2.5), :103 (Pre-Flight 3); plugins/spades/skills/setup/reference/config-file.md:17
effort: small
confidence: high
status: open
created: 2026-12-31
discovered_while: P-multi-agent-instructions-in-setup-mpE2
sightings: 2
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/178
linear_issue_id:
---

## What
On a re-run, Step 8 of `/spades:setup` compares the current config with the new choices and asks before anything is applied. It is Step 7 on main at b4f8139, with the same text. Three parts of it leave the agent to guess, or say something that does not hold:

- **A refresh has no next step.** "Nothing changed" asks **Yes, refresh** / **Cancel** (skills/setup/SKILL.md:286-291). "Fresh install" goes to Step 10 (:285) and **Apply changes** to Step 9 or Step 10 (:331-332). **Yes, refresh** names none, so the agent chooses whether to rewrite the config or to start at a later step.
- **The Leads switch has no line.** The step says "List only fields present in either config" (:319). Pre-Flight 3 captures `current_leads` (:103) and the config holds `leads:`, but the diff has no line for it (:300-312) and no later step uses the captured value. `reference/config-file.md:17` shows `leads: on  # or: off` and does not say that a re-run keeps the recorded value.
- **"Before any writes" comes after a write.** The diff reads "Confirm these changes before any writes happen" (:297-298), the introduction says the step "confirms before any write" (:32), and both questions offer "Cancel — exit without writes" (:290-291, :332). In CLI mode the diff is first written to `.spades/.tmp/setup-changes.md` (:292-294), and Pre-Flight 2.5 has already made a branch and a worktree through `/repo:newbranch` (:84-89). Neither cancel path says what becomes of them.

## Why it matters
After **Yes, refresh**, two agents can do different things to the same repository. On a repository with `leads: off`, the text does not settle whether a re-run writes `leads: on`; with GitHub or GitLab that would start publishing issues the human had switched off. This is a reading of the text, and no run has shown it. A human who cancels is told that nothing was written while a scratch file, a branch and a worktree remain.

## Suggested action
Name the step that **Yes, refresh** continues at. Add a `Leads:` line to the diff, or say in Step 8 and in `reference/config-file.md` that setup carries `leads:` through as recorded. Reword the promise to what holds: `.spades/config`, `AGENTS.md` and the project documents stay as they are until the human confirms. Say what a cancel does with the scratch file and the setup worktree.

## Sightings
- 2026-12-31 — while P-multi-agent-instructions-in-setup-mpE2; context: setup-practice-2026-12-31/step-8-refresh-next-step (also covers setup-practice-2026-12-31/before-any-writes, the same step in the same practice runs); evidence: Task 4's practice runs of the setup skill in throwaway repositories (three passes, fresh-context subagents on scripted answers; Plan audit trail, 2026-12-31), as the coordinator reported them; checked by worker-leads by reading plugins/spades/skills/setup/SKILL.md:32, :84-89, :103, :283-332 and reference/config-file.md:17 at this revision, by `git grep` for `current_leads` and `leads:` under skills/setup/ at b4f8139 (SKILL.md:101 and reference/config-file.md:17 only), and by reading Step 7 on main at b4f8139, where the refresh question, the "List only fields" sentence, the scratch file and both promises read the same; the Leads-switch consequence and the worktree left by a cancel are this worker's reading and were not run; branch: feat/setup-records-multi-agent-instructions; revision: f53d6465f330625c642faf7440732bdb05c449ed.
- 2026-12-31 — while P-multi-agent-instructions-in-setup-mpE2; context: setup-practice-2026-12-31/diff-footer-and-fields; evidence: practice passes 6 and 7 of the setup skill on the reworked text (fresh-context subagents on scripted answers; Plan audit trail, 2026-12-31), as the coordinator reported them for the third evaluation. They met the Leads-switch and scratch-file parts again, and one more guess in the same step: the diff's closing line, ".spades/config and the AGENTS.md marker block will be updated." (skills/setup/SKILL.md:317), is fixed text and prints when the content of only one of the two changes. Checked by worker-leads by reading plugins/spades/skills/setup/SKILL.md:283-339 at this revision, by `git show b4f8139:plugins/spades/skills/setup/SKILL.md` (the closing line at :300, "List only fields present in either config" at :305, the scratch file at :280 and "before any writes" at :285 on main), and in the practice repositories: the twenty diffs of passes 6 and 7 have no Leads line while each config holds `leads: on`, and the run 14 diffs of both passes mark every config field `(unchanged)`, change the `AGENTS.md` section alone and print that closing line; branch: feat/setup-records-multi-agent-instructions; revision: 933ec1b92d6356916d6f0ce6d472d8c1f144adf7.

## History
- 2026-12-31 — GitHub mirror created: issue #178 (https://github.com/ChrisFmlyc/spades/issues/178), labels spades:lead + bug (both already in the repo); verified by read-back of title, OPEN state, labels and body (body identical to the one sent, Lead ID and context key present); searches before the create, by Lead ID and by subject, found no earlier issue, and the search by Lead ID after it returns #178 alone; worker-leads in the Evaluate completion check of P-multi-agent-instructions-in-setup-mpE2, mirror operations run in-worker, dispatch mode degraded (the caller asked for no further delegation).
- 2026-12-31 — GitHub mirror updated: sighting 2 (context setup-practice-2026-12-31/diff-footer-and-fields) added to issue #178 as one comment, https://github.com/ChrisFmlyc/spades/issues/178#issuecomment-8268358716; the issue had no comment before it; verified by read-back of the comment (Lead ID, context key and revision present), OPEN state and labels spades:lead + bug unchanged; worker-leads in the Evaluate completion check of P-multi-agent-instructions-in-setup-mpE2 (third evaluation), mirror operation run in-worker, dispatch mode degraded (the caller asked for no further delegation).
