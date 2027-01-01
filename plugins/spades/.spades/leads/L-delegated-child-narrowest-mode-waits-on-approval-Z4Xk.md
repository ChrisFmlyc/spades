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
sightings: 2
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
- 2027-01-01 — while P-multi-agent-instructions-in-setup-mpE2; context: live-run-2027-01-01/approval-required-holds-first-read; evidence: the T3 Code live run of `/spades:review` that `/spades:loop` made for its post-evaluation re-check, in a throwaway repository with nobody present (Plan audit trail, 2027-01-01, the `Loop — post-evaluation re-check at a0b2a76` line and its `T3 Code live run` sub-line), as the coordinator reported it: the session started four reviewers with `delegate_task` on `codex` / `gpt-6.3-astra` at `reasoningEffort: high` in `runtimeMode: approval-required`, each task opening with the agent's brief path and its read-only limit; each child's first action, a `cat` of its brief file, raised an approval request that nobody answered, and after about 14 minutes the run was cancelled and wrote no report. This run observed the wait that § Why it matters infers from the first sighting, and it held all four children at their first read, the read of the brief that `docs/FRAMEWORK.md § Model and settings` has the task name. Checked by worker-leads by reading the Plan's audit trail (the sub-line records the start call, the first read held for a person's approval and the run stopped with no report; the `cat`, the count of minutes and the cancellation are the coordinator's report) and plugins/spades/docs/FRAMEWORK.md:2596-2614 at this revision, where the delegation-tool row and the child's task stand at the lines `area:` cites; the audit trail says the re-check's rows ran on the text of 3670f63, with `CHANGELOG.md` alone changed after it; the learning captured from this run is plugins/spades/.spades/learnings/2027-01-01-a-check-through-a-delegation-tool-names-what-it-reads-unattended.md; branch: feat/setup-records-multi-agent-instructions; revision: a0b2a76d29f73edf9c5a3fa2f07acf75229b5155.

## History
- 2026-12-31 — GitHub mirror created: issue #183 (https://github.com/ChrisFmlyc/spades/issues/183), labels spades:lead + enhancement (both already in the repo); verified by read-back of title, OPEN state, labels and body (body identical to the one sent, Lead ID and context key present); searches before the create, by Lead ID and by subject, found no earlier issue, and the search by Lead ID after it returns #183 alone; worker-leads in the Evaluate completion check of P-multi-agent-instructions-in-setup-mpE2 (third evaluation), mirror operations run in-worker, dispatch mode degraded (the caller asked for no further delegation).
- 2027-01-01 — GitHub mirror reconciled: issue #183 (https://github.com/ChrisFmlyc/spades/issues/183) still carried `:2605-2610` for the child's task in its Area line, which commit 3670f63 had moved to `:2605-2614` in this file. Its body was edited to the file's `area:`, with nothing else changed. Verified by read-back: the body is identical to the one sent and, from What to the sighting, equals this file; the state is OPEN, the labels spades:lead + enhancement are unchanged and the issue has no comment. No sighting was added. worker-leads for the Stage 8 re-check of P-multi-agent-instructions-in-setup-mpE2 in `/spades:loop`, mirror operation run in-worker, dispatch mode degraded (the caller asked for the mirror operations to be done in-worker).
- 2027-01-01 — GitHub mirror updated: sighting 2 (context `live-run-2027-01-01/approval-required-holds-first-read`) posted as a comment on issue #183 (https://github.com/ChrisFmlyc/spades/issues/183#issuecomment-8269292446). Before the write the issue was OPEN with no comment, so none carried this context key. Verified by read-back: the comment's body is identical to the one sent and names the Lead ID and the context key, the issue has that one comment, its state is OPEN and its labels spades:lead + enhancement are unchanged. The issue's body was left as it is. worker-leads in the Learn completion check of P-multi-agent-instructions-in-setup-mpE2 in `/spades:loop`, mirror operation run in-worker, dispatch mode degraded (the caller asked for no further delegation).
