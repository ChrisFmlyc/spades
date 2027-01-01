---
id: L-agents-lead-in-reword-reads-as-section-edit-amXF
title: A later rewording of the Agents and models lead-in would make setup read every earlier repository's section as differing from its record
project: spades-framework
type: enhancement
area: plugins/spades/skills/setup/reference/agent-instructions.md:25-30 (§ 1 — The choice), :53 (the row for a record and a section that differ), :114-126 (§ 5, the section as written)
effort: small
confidence: medium
status: closed
created: 2027-01-01
discovered_while: P-multi-agent-instructions-in-setup-mpE2
sightings: 1
promoted_to: Q-setup-names-the-lead-in-by-its-sentence-H8cL
closed_reason: done
github_issue: https://github.com/ChrisFmlyc/spades/issues/185
linear_issue_id:
---

## What
`/spades:setup` Step 7 compares the agent instructions recorded in `.spades/config` with the `## Agents and models` section of `AGENTS.md`. `reference/agent-instructions.md § 1` takes the section's instructions as "all the text under that heading apart from the lead-in paragraph where it reads as § 5 gives it: each bullet is one instruction, and so is each other paragraph" (:27-30). § 5 holds that lead-in as fixed text (:117-122), which Step 15 writes above the bullets.

The lead-in is therefore recognised only by the wording of the release that is running. If a later release changes the paragraph in § 5, a repository set up by an earlier release still holds the earlier wording, which no longer reads as § 5 gives it. On that repository's next setup run the earlier paragraph counts as an instruction, the section holds one more instruction than the record, and the row "The record and the section differ" (:53) asks the human which stands, with SPADES's own paragraph listed under `Section` beside the human's instructions. **The record** settles it, and the run after that agrees.

This is a reading of the text. The file is new on this branch and no released version has another wording of the lead-in, so no run can show it today.

## Why it matters
Every repository with recorded instructions would be asked once, after the upgrade, to settle a difference that nobody made. **The section** there would pass SPADES's earlier paragraph to the draft as part of the human's description. Nothing ties the lead-in to a version, so the first release that rewords it meets this. The cost is one confusing question in each repository; no recorded instruction is lost.

## Suggested action
Recognise the lead-in by something that outlasts its wording: its place, as the text between the heading and the first bullet, or a list in § 1 of every wording a release has written. Check the result with one run of setup on a section that holds an earlier lead-in.

## Sightings
- 2027-01-01 — while P-multi-agent-instructions-in-setup-mpE2; context: review-diff-2027-01-01/lead-in-reword-makes-sections-differ; evidence: an unconfirmed finding of the fresh-context diff re-review of 933ec1b..3670f63, also noticed by the `/codereview:fix` subagent that made commit 7602993, both as the coordinator reported them for the Stage 8 re-check (reviewer text, read as evidence); checked by worker-leads by reading plugins/spades/skills/setup/reference/agent-instructions.md:23-53 and :101-126 at this revision, by `git show 7602993` (the commit that wrote "apart from the lead-in paragraph where it reads as § 5 gives it") and by `git cat-file -e b4f8139:plugins/spades/skills/setup/reference/agent-instructions.md` (the file is not on main, so no release holds another wording); the question on an upgraded repository is inferred and was not run; branch: feat/setup-records-multi-agent-instructions; revision: 3670f6375d58d061cb2a42601a5d21d98caf0edd.

## History
- 2027-01-01 — GitHub mirror created: issue #185 (https://github.com/ChrisFmlyc/spades/issues/185), labels spades:lead + enhancement (both already in the repo); verified by read-back of title, OPEN state, labels and body (body identical to the one sent, Lead ID and context key present, no comment); searches before the create, by Lead ID and by subject, found no earlier issue, and the search by Lead ID after it returns #185 alone; worker-leads for the Stage 8 re-check of P-multi-agent-instructions-in-setup-mpE2 in `/spades:loop`, mirror operations run in-worker, dispatch mode degraded (the caller asked for the mirror operations to be done in-worker).
- 2027-01-01 — Promoted to Q-setup-names-the-lead-in-by-its-sentence-H8cL by `/spades:quick`, on the route the human chose (the fix asked for on the quick path); local promotion written in the Quick worktree on branch fix/setup-lead-in-named-by-its-sentence so it ships in that item's commit.
- 2027-01-01 — GitHub mirror updated for the promotion: comment naming Q-setup-names-the-lead-in-by-its-sentence-H8cL and its branch posted on issue #185 (https://github.com/ChrisFmlyc/spades/issues/185#issuecomment-8271641225) and the `spades:lead` label removed; the issue had no comment before it; verified by read-back: the issue is OPEN with the label `enhancement` alone and holds that one comment, identical to the text sent; worker-leads for `/spades:quick`, mirror operations run in-worker.
- 2027-01-01 — Closed as done by `/spades:close` for Q-setup-names-the-lead-in-by-its-sentence-H8cL, whose PR merged; the merge is the authorised decision (`docs/FRAMEWORK.md § Leads handoff → When a Lead's work ships`). Evidence: PR https://github.com/ChrisFmlyc/spades/pull/191, read through `gh pr view` as MERGED by ChrisFmlyc at 2027-01-01T03:06:25Z, merge commit 8cd1e73116ac83d966a1107ea3efb077bd5b317b. The result that addresses the Lead: `plugins/spades/skills/setup/reference/agent-instructions.md` § 1 (:27-31 at that revision) takes as the lead-in "the paragraph that opens "The human recorded these instructions at"", so the paragraph is known by its opening words and the rest of § 5's wording can change. The lead-in 6.22.0 wrote (`git show 4a28a29:plugins/spades/skills/setup/reference/agent-instructions.md`, second sentence "They set the model and settings of each sub-agent a session starts in this project") and the one 6.23.2 writes (second sentence "They say how agents are used in this project") both open with those words. Check, as the Quick item's audit trail records it: a fresh-context agent dry-ran § 1 on a section holding the 6.22 lead-in and found the record and the section agreeing, and on the same section with one paragraph added by hand found them differing, with that paragraph listed as an instruction. Left out: (1) the suggested action names two forms, the lead-in's place between the heading and the first bullet, or a list in § 1 of every wording a release has written; the shipped rule is neither and rests on the paragraph's opening words, so a release that rewords those words would bring the question back for repositories set up earlier; (2) the check was a dry run by an agent reading the file, and the one run of `/spades:setup` on a section holding an earlier lead-in that the suggested action asks for was not made. worker-leads for `/spades:close`, in the worktree on branch chore/ship-setup-names-the-lead-in-by-its-sentence at 8cd1e73; read back `status: closed`, `closed_reason: done`, `sightings: 1` with one sighting entry.
- 2027-01-01 — GitHub mirror closed: verified. Closing comment with the reason `done`, the PR and merge commit, the result, the check and both parts left out posted on issue #185 (https://github.com/ChrisFmlyc/spades/issues/185#issuecomment-8271771813), then the issue closed as completed. Before the write the issue was OPEN with the promotion comment alone, and the search by Lead ID in titles returned #185 alone. Read-back: state CLOSED, state reason COMPLETED, closed at 2027-01-01T03:08:00Z, label `enhancement` alone, two comments, the second identical to the text sent; worker-leads for `/spades:close`, mirror operations run in-worker.
