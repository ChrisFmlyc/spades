---
id: L-setup-confirmation-forms-missing-ZzdY
title: Setup's confirmation block has no form for a newly created AGENTS.md, for several skipped documents, or for which next steps print
project: spades-framework
type: enhancement
area: plugins/spades/skills/setup/reference/confirmation.md:13-37; plugins/spades/skills/setup/SKILL.md:417-430 (Step 15), :452-467 (Step 16), :480-484 (Step 17)
effort: small
confidence: high
status: open
created: 2026-12-31
discovered_while: P-multi-agent-instructions-in-setup-mpE2
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/179
linear_issue_id:
---

## What
`reference/confirmation.md` gives the block that Step 17 of `/spades:setup` prints as one example: a re-run in which `AGENTS.md` existed, four documents were scaffolded and one was skipped (:13-37). Step 17 asks for "one line for each thing this run chose, wrote, skipped or failed, then the next steps" (skills/setup/SKILL.md:482-484). Three cases that a first run meets have no line to copy:

- **A new `AGENTS.md`.** Step 15 creates the file when it is missing and appends the block when the file has no markers (SKILL.md:419-420, :430). The example has only `✓ Updated: AGENTS.md (marker block re-stamped v2.0.0 → v<agents-version>)` (:25).
- **Several skipped documents.** `○ Skipped: INTENT.md (run /spades:intent to scaffold)` names one file and one skill (:28). For two or more, the reference does not say whether each gets a line or how one line names their skills.
- **Next steps.** The list is fixed at six lines (:30-36). It tells the human to "fill INTENT.md with real content" two lines after reporting that file as skipped, and the reference does not say whether a skipped document's line changes, or whether a document that Step 16 found complete keeps its line.

On main at b4f8139 the block is the same apart from the `Agents:` line and the step numbers.

## Why it matters
The block is the human's record of what setup did. In the practice runs of 2026-12-31 the scripted answer to each document question was Skip, and the first-run repositories had no `AGENTS.md`, so each fresh-context subagent had to invent these lines, and the same run can read differently each time. A first run is the common case.

## Suggested action
Add the forms to `reference/confirmation.md`: a `✓ Created: AGENTS.md` line and one for a block appended to an existing file, a `○ Skipped:` form that holds several files, and a rule for which Next-steps lines print and how a skipped or complete document's line reads.

## Sightings
- 2026-12-31 — while P-multi-agent-instructions-in-setup-mpE2; context: setup-practice-2026-12-31/confirmation-forms; evidence: Task 4's practice runs of the setup skill in throwaway repositories (three passes, fresh-context subagents on scripted answers that skip every document; Plan audit trail, 2026-12-31), as the coordinator reported them; checked by worker-leads by reading plugins/spades/skills/setup/reference/confirmation.md:1-59 and SKILL.md:417-430, :452-467, :480-484 at this revision, and by `git diff b4f8139 HEAD` over the reference, which shows that this Plan added the `Agents:` line and its paragraph and changed step numbers; branch: feat/setup-records-multi-agent-instructions; revision: f53d6465f330625c642faf7440732bdb05c449ed.

## History
- 2026-12-31 — GitHub mirror created: issue #179 (https://github.com/ChrisFmlyc/spades/issues/179), labels spades:lead + enhancement (both already in the repo); verified by read-back of title, OPEN state, labels and body (body identical to the one sent, Lead ID and context key present); searches before the create, by Lead ID and by subject, found no earlier issue, and the search by Lead ID after it returns #179 alone; worker-leads in the Evaluate completion check of P-multi-agent-instructions-in-setup-mpE2, mirror operations run in-worker, dispatch mode degraded (the caller asked for no further delegation).
