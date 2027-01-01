---
id: L-environment-instruction-unclear-when-harnesses-nest-Yw1X
title: The rule on which sessions an environment's instruction is for does not say where a session runs when one environment starts another harness
project: spades-framework
type: enhancement
area: plugins/spades/docs/FRAMEWORK.md:2582-2585 (§ Model and settings, which sessions an instruction is for); plugins/spades/skills/setup/reference/agent-instructions.md:77-81 (§ 3 — The draft, an instruction that names its environment)
effort: small
confidence: medium
status: open
created: 2027-01-01
discovered_while: Q-agent-instructions-review-leftovers-tesQ
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/196
linear_issue_id:
---

## What
`docs/FRAMEWORK.md § Model and settings` says which of the recorded agent instructions a session follows: "One that says where it holds, as in "In T3 Code, …", is for the sessions running there; any other is for every session" (:2584-2585). Setup writes such instructions. `skills/setup/reference/agent-instructions.md` § 3 keeps every name the human gave, "an environment such as T3 Code, Orca or Claude Code", and where the description gives different environments different instructions, "each instruction names its own, as in "In Orca, …"" (:77-81).

Neither text says where a session runs when one environment starts a session of another harness. T3 Code and Orca start sessions of Claude Code and of other harnesses, so a Claude Code session started from T3 Code can be read in two ways:

- It runs in T3 Code, so it takes an instruction that opens "In T3 Code, …".
- It is a Claude Code session, so it takes an instruction that opens "In Claude Code, …", and the T3 Code one is for something else.

The text does not choose between them, does not say which instruction holds when the record has one for each environment and they differ, and names nothing by which a session tells where it runs.

A fresh-context agent dry-running the section reported that this decides its answer. The text was read in the worktree and is silent on all three points. No run is known in which two sessions read it differently.

## Why it matters
The instructions a session takes decide the model and the settings each of its sub-agents runs on. Two sessions in the same nested setup can read the rule differently: one starts its sub-agents on the recorded model, the other on the default. Each believes it followed the record, so the human is not told. Setup's own example lists T3 Code, Orca and Claude Code side by side as environments, and the first two commonly host the third, so a record that names more than one of them is a likely one. How often a record gives nested environments different instructions is not known.

## Suggested action
Say in § Model and settings what "running there" means for a session that one environment started in another harness: for example, that it runs in both and takes the instructions for both. Name which instruction holds where two of them differ, and how a session tells where it runs, such as by the tools it is offered or by what started it. Have setup's § 3 point to that rule. Check the result with a fresh-context dry run for a Claude Code session started from T3 Code, against a record that holds one "In T3 Code, …" and one "In Claude Code, …" instruction.

## Sightings
- 2027-01-01 — while Q-agent-instructions-review-leftovers-tesQ; context: Q-agent-instructions-review-leftovers-tesQ/practice-2/nested-environment; evidence: the second practice run of the item, in which a fresh-context agent dry-ran `§ Model and settings` and found that the reading of "running there" decides whether a Claude Code session inside T3 Code takes an "In T3 Code, …" instruction, as the coordinator reported it (read as evidence); checked by worker-leads by reading plugins/spades/docs/FRAMEWORK.md:2570-2628 and plugins/spades/skills/setup/reference/agent-instructions.md:59-93 in the worktree, which holds the caller's uncommitted edits to `FRAMEWORK.md` over this revision, by a search of `FRAMEWORK.md`, the setup skill and `AGENTS.md` for another place that says where a session runs (none), and by `git diff main...HEAD` on both files (the item reworded the first sentence of the paragraph and left "is for the sessions running there" as it is on main); the nested case rests on this worker's own session, a Claude Code session that was offered T3 Code's tools; that two sessions would read the rule differently is inferred and was not run; branch: fix/agent-instructions-review-leftovers; revision: e04b3e047afeffd151a2268fb55e4cd39a108cb4.

## History
- 2027-01-01 — GitHub mirror created: issue #196 (https://github.com/ChrisFmlyc/spades/issues/196), labels spades:lead + enhancement (both already in the repo); verified by read-back of title, OPEN state, labels and body (title and body identical to the ones sent, Lead ID and context key present, no comment); searches before the create, by Lead ID in titles and by subject, found no earlier issue, and the search by Lead ID after it returns #196 alone; worker-leads for `/spades:quick` Step 3 of Q-agent-instructions-review-leftovers-tesQ, mirror operation run in-worker, dispatch mode degraded (the caller asked for the mirror operations to be done in-worker).
