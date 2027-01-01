---
id: L-delegated-child-narrowest-mode-waits-on-approval-Z4Xk
title: On a delegation tool whose narrowest permission mode asks a person to approve reads, a read-only sub-agent waits when nobody is present
project: spades-framework
type: enhancement
area: plugins/spades/docs/FRAMEWORK.md:2602 (§ Model and settings, the delegation-tool row), :2605-2614 (the child's task)
effort: small
confidence: medium
status: open
created: 2026-12-31
discovered_while: P-multi-agent-instructions-in-setup-mpE2
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/183
linear_issue_id:
---

## What
`docs/FRAMEWORK.md § Model and settings` says how a session starts a sub-agent on the model the repository's record names. Where the harness reaches that model through a delegation tool that takes a provider and a model, the session "starts a child on that model with the narrowest permissions the tool offers that still let it do the work" (docs/FRAMEWORK.md:2602).

In a live run in T3 Code, `/spades:review` started its four read-only panel agents this way, each in the tool's narrowest mode, `approval-required`. That mode held three plain file reads of one child until a person approved them. They were approved in the T3 Code interface and the run finished with the recorded model and settings.

T3 Code's delegation tool has no read-only mode. Its own description of the mode argument reads: "Omit unless the user asks for a supervised child. Narrow modes pause for human approval, not read-only." So on this harness the narrowest mode limits a child by asking a person, and the next mode up lets the child edit files.

## Why it matters
A bundled agent's read-only limit reaches a delegated child as an instruction in its task. The rule backs it with the narrowest mode, which on this harness needs a person for each held read. A run with nobody present waits there: `/spades:loop` starts the diff-review and panel agents without a person watching. That wait was not run; it follows from the three held reads. The other choice the tool offers widens what a read-only agent may do. No harness other than Claude Code and T3 Code was checked, so it is not known how many delegation tools behave this way.

## Suggested action
Decide what the rule asks for when the narrowest mode waits on a person, and write it in § Model and settings: for example, the narrowest mode that runs unattended when the session itself runs unattended, with the read-only limit stated in the task and the human told once which mode ran. Check the result with one unattended run in T3 Code.

## Sightings
- 2026-12-31 — while P-multi-agent-instructions-in-setup-mpE2; context: live-run-2026-12-31/approval-required-holds-reads; evidence: the T3 Code live run of `/spades:review` at this revision (Plan audit trail, 2026-12-31, row C5 of the third evaluation: four delegated children in `approval-required`, three reads of one child held and approved from outside the run), as the coordinator reported it; checked by worker-leads by reading plugins/spades/docs/FRAMEWORK.md:2570-2618 at this revision and the description of the mode argument of T3 Code's delegation tool, quoted above; the wait in an unattended run is inferred and was not run; branch: feat/setup-records-multi-agent-instructions; revision: 933ec1b92d6356916d6f0ce6d472d8c1f144adf7.

## History
- 2026-12-31 — GitHub mirror created: issue #183 (https://github.com/ChrisFmlyc/spades/issues/183), labels spades:lead + enhancement (both already in the repo); verified by read-back of title, OPEN state, labels and body (body identical to the one sent, Lead ID and context key present); searches before the create, by Lead ID and by subject, found no earlier issue, and the search by Lead ID after it returns #183 alone; worker-leads in the Evaluate completion check of P-multi-agent-instructions-in-setup-mpE2 (third evaluation), mirror operations run in-worker, dispatch mode degraded (the caller asked for no further delegation).
- 2027-01-01 — GitHub mirror reconciled: issue #183 (https://github.com/ChrisFmlyc/spades/issues/183) still carried `:2605-2610` for the child's task in its Area line, which commit 3670f63 had moved to `:2605-2614` in this file. Its body was edited to the file's `area:`, with nothing else changed. Verified by read-back: the body is identical to the one sent and, from What to the sighting, equals this file; the state is OPEN, the labels spades:lead + enhancement are unchanged and the issue has no comment. No sighting was added. worker-leads for the Stage 8 re-check of P-multi-agent-instructions-in-setup-mpE2 in `/spades:loop`, mirror operation run in-worker, dispatch mode degraded (the caller asked for the mirror operations to be done in-worker).
