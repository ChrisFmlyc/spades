---
id: L-bundled-agent-model-harness-cannot-start-S3Vj
title: Every bundled agent's definition names the model opus, and no rule says what a session does in a harness that cannot start that model
project: spades-framework
type: enhancement
area: plugins/spades/docs/FRAMEWORK.md:2593 (§ Model and settings, the model a bundled agent runs on when no instruction gives one), :2602-2609 (the sentence and the table on starting a sub-agent on a model); plugins/spades/agents/ (line 4, the `model:` line, of all six definitions)
effort: small
confidence: low
status: open
created: 2027-01-01
discovered_while: Q-agent-instructions-review-leftovers-tesQ
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/197
linear_issue_id:
---

## What
This is an open question from a diff review, recorded so that it is checked. No run has shown a failure.

All six agents under `agents/` carry `model: opus` on line 4 of their definitions. `docs/FRAMEWORK.md § Model and settings` says that a bundled agent no instruction gives a model, or in a repository with no record, runs on "the model its definition names" (:2593).

The section then says how a session starts a sub-agent "on a model the session's instructions give it through what the harness offers for that model" (:2602-2603). The table under that sentence ends with a row for a harness that reaches the model through neither tool. There the session "Starts the sub-agent on a model the harness offers, and tells the human once in the run which model was asked for and which one ran" (:2609). As written, that row is reached for a model the session's instructions give. For the model a definition names, the section has no such step.

So for a session in a harness that cannot start that model, such as a Codex session in a repository with no record, the section does not say which model the bundled agent runs on, or that the human is told.

What is not known: whether Codex reads the `model:` line of a file under `agents/` at all, and what it does with a model name it cannot start. No Codex session was run.

## Why it matters
The bundled agents are the fresh-context diff reviewer, the four review panel personas and the researcher. `/spades:quick`, `/spades:evaluate`, `/spades:review` and `/spades:research` rest on their answers. If a harness starts one on another model and says nothing, the human reads a review as coming from the model the definition names when it did not. If the start fails, the skill has no reviewer. A harness may also fall back to the session's own model by itself, which would leave only the missing rule and the untold human. Which of these happens is not known.

## Suggested action
Run one skill that starts a bundled agent, such as `/spades:review`, in Codex in a repository with no record, and note which model the agents ran on and whether the session said so. If the run shows a failed start or a silent change of model, let the rule for a model the harness cannot reach cover the model a definition names as well as one the instructions give.

Related: L-model-start-table-no-order-or-child-settings-Inyv, open, on the same table; its second sighting records that the table is reached only for a model the instructions give. L-readme-says-codex-has-no-sub-agents-ZsFd, open, on whether Codex runs sub-agents in parallel, which is also untested.

## Sightings
- 2027-01-01 — while Q-agent-instructions-review-leftovers-tesQ; context: Q-agent-instructions-review-leftovers-tesQ/review-diff-2/U1; evidence: unconfirmed entry U1 of the item's second fresh-context diff review, as the coordinator reported it (reviewer text, read as evidence and kept as a question); checked by worker-leads by reading plugins/spades/docs/FRAMEWORK.md:2570-2628 in the worktree, which holds the caller's uncommitted edits to that file over this revision, and the `model:` line of the six files under plugins/spades/agents/ (all `opus`); by `git diff main...HEAD` and `git diff` on `FRAMEWORK.md`, the sentence above the table read "for the model the record gives" on main, which has the same reach as the worktree's, and read "on the model the table above gives it" at this revision as committed, which reached the table for a definition's model too; no Codex session was run, and whether Codex reads the `model:` line was not checked; branch: fix/agent-instructions-review-leftovers; revision: e04b3e047afeffd151a2268fb55e4cd39a108cb4.

## History
- 2027-01-01 — GitHub mirror created: issue #197 (https://github.com/ChrisFmlyc/spades/issues/197), labels spades:lead + enhancement (both already in the repo); verified by read-back of title, OPEN state, labels and body (title and body identical to the ones sent, Lead ID and context key present, no comment); searches before the create, by Lead ID in titles and by subject, found no earlier issue, and the search by Lead ID after it returns #197 alone; worker-leads for `/spades:quick` Step 3 of Q-agent-instructions-review-leftovers-tesQ, mirror operation run in-worker, dispatch mode degraded (the caller asked for the mirror operations to be done in-worker).
