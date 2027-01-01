---
id: L-model-start-table-no-order-or-child-settings-Inyv
title: The table for starting a sub-agent on its model gives no order between a sub-agent tool and a delegation tool, and does not say how settings reach a delegated child
project: spades-framework
type: enhancement
area: plugins/spades/docs/FRAMEWORK.md:2602-2609 (§ Model and settings, the table headed "The harness reaches that model through"), :2611-2620 (the child's task), :2622-2624 (a setting the harness cannot apply)
effort: small
confidence: medium
status: open
created: 2027-01-01
discovered_while: Q-agent-instructions-review-leftovers-tesQ
sightings: 2
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/194
linear_issue_id:
---

## What
`docs/FRAMEWORK.md § Model and settings` says how a session starts a sub-agent on the model its instructions give. A table picks the way by what "the harness reaches that model through" (:2605-2609): its sub-agent tool with an argument for the model or the settings, a delegation tool that takes a provider and a model, or neither. Two things are left open.

1. **No order when both reach the model.** A harness can offer both tools for one model. In T3 Code running Claude Code, the sub-agent tool takes a model argument and the delegation tool takes a provider and a model, so a model of the session's own provider is reached through either. The table names neither first. The two rows differ in more than the call. Under the first, a bundled agent is started "by name" and the harness applies its definition. Under the second, the child is held to the agent's `tools:` line by the words of its task, and the harness holds it to "the permissions the tool started it with, which can allow more than the `tools:` line does" (:2617-2619).
2. **No word on a delegated child's settings.** The first row starts the sub-agent "with that argument", for the model or the settings. The delegation row starts "a child on that model" and gives it its task (:2608); neither the row nor the paragraph on the task (:2611-2620) says how the settings the instructions give, such as a reasoning effort, reach the child. The sentence on a setting "the harness cannot apply" (:2622-2624) covers only that case. In one recorded live run a session passed the reasoning effort as an argument of T3 Code's delegation tool (the second sighting of L-delegated-child-narrowest-mode-waits-on-approval-Z4Xk), which the text does not ask for.

A fresh-context agent dry-running the section reported both. The text was read at this revision and is silent on both; no run is known in which two sessions chose differently.

## Why it matters
On a harness with both tools, two sessions can start the same bundled agent in two ways: one held to its tools by the harness, one held by its task under wider permissions. Which one runs decides how firmly a read-only agent is kept read-only. A delegated child can also run at the harness's own settings when the tool had an argument for the ones the human recorded, and the human is not told, because the telling is tied to a setting the harness cannot apply. How many harnesses offer both tools for one model is not known.

## Suggested action
Give the table an order for a model both tools reach; the sub-agent tool first would keep a bundled agent under the harness's own tool limit. Say in the delegation row that the settings go in the tool's arguments where it takes them, and that a setting it takes no argument for falls under the sentence at :2622-2624. Check the result with a fresh-context dry run of the section for a harness that has both tools.

Related: L-delegated-child-narrowest-mode-waits-on-approval-Z4Xk, open, on the permissions the same row starts a child with.

## Sightings
- 2027-01-01 — while Q-agent-instructions-review-leftovers-tesQ; context: Q-agent-instructions-review-leftovers-tesQ/practice-1/start-table; evidence: the practice run of the item, in which a fresh-context agent dry-ran `§ Model and settings` and reported both gaps, as the coordinator reported it (read as evidence); checked by worker-leads by reading plugins/spades/docs/FRAMEWORK.md:2570-2628 at this revision and by `git diff main...HEAD` on that file (the item changed the sentence above the table and the wording of its last row, and neither gap); the T3 Code example rests on the tools this worker's own session was offered and on the live run recorded in L-delegated-child-narrowest-mode-waits-on-approval-Z4Xk; that two sessions would choose differently is inferred and was not run; branch: fix/agent-instructions-review-leftovers; revision: e04b3e047afeffd151a2268fb55e4cd39a108cb4.
- 2027-01-01 — while Q-agent-instructions-review-leftovers-tesQ; context: Q-agent-instructions-review-leftovers-tesQ/review-diff-1/F4; evidence: finding F4 of the item's first fresh-context diff review, which both practice runs of the item also reported, as the coordinator reported it (reviewer text, read as evidence). It adds two points about the same table. The sentence above the table has the session start a sub-agent "on a model the session's instructions give it" (:2602-2603), so the table is reached for a model the instructions give. An instruction that gives settings and no model leaves the sub-agent on its default model (:2593), and the section then names no way to apply the setting: the argument the first row speaks of belongs to a table that is not reached. The first row also reads "with an argument for the model or the settings" and "with that argument" (:2607), one argument, where a harness's sub-agent tool can take one for the model and one for the settings. Both belong with point 2 of § What, on how settings reach a sub-agent, and one rewrite of the table would settle them. Checked by worker-leads by reading plugins/spades/docs/FRAMEWORK.md:2587-2624 in the worktree, which holds the caller's uncommitted edits to that file over this revision, and by `git diff main...HEAD` and `git diff` on it: the first row is the same on main, and the sentence above the table read "for the model the record gives" on main, so both points predate the item; at this revision as committed the sentence read "on the model the table above gives it", which reached the table for a default model too. No harness was run for this sighting; branch: fix/agent-instructions-review-leftovers; revision: e04b3e047afeffd151a2268fb55e4cd39a108cb4.

## History
- 2027-01-01 — GitHub mirror created: issue #194 (https://github.com/ChrisFmlyc/spades/issues/194), labels spades:lead + enhancement (both already in the repo); verified by read-back of title, OPEN state, labels and body (title and body identical to the ones sent, Lead ID and context key present, no comment); searches before the create, by Lead ID in titles and by subject, found no earlier issue, and the search by Lead ID after it returns #194 alone; worker-leads for `/spades:quick` Step 3 of Q-agent-instructions-review-leftovers-tesQ, mirror operation run in-worker, dispatch mode degraded (the caller asked for the mirror operations to be done in-worker).
- 2027-01-01 — GitHub mirror updated: sighting 2 (context `Q-agent-instructions-review-leftovers-tesQ/review-diff-1/F4`) posted as a comment on issue #194 (https://github.com/ChrisFmlyc/spades/issues/194#issuecomment-8272301627). Before the write the issue was OPEN with no comment, so none carried this context key. Verified by read-back: the comment's body is identical to the one sent and names the Lead ID and the context key, the issue has that one comment, its state is OPEN and its labels spades:lead + enhancement are unchanged. The issue's body was left as it is. worker-leads for `/spades:quick` Step 3 of Q-agent-instructions-review-leftovers-tesQ, mirror operation run in-worker, dispatch mode degraded (the caller asked for the mirror operations to be done in-worker).
