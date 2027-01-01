---
id: L-started-orchestrating-session-model-unnamed-Riw2
title: The rule for a session that starts another orchestrating session gives no model when the started session's instructions name none, and no settings in either case
project: spades-framework
type: enhancement
area: plugins/spades/docs/FRAMEWORK.md:2626-2629 (§ Model and settings, the last paragraph, on the orchestrating model), :2587-2594 (the sentence and the table on each sub-agent's model and settings), :2602-2609 (the table on starting a sub-agent on a model)
effort: small
confidence: medium
status: open
created: 2027-01-01
discovered_while: Q-agent-instructions-review-leftovers-tesQ
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/199
linear_issue_id:
---

## What
`docs/FRAMEWORK.md § Model and settings` ends with the rule for the orchestrating model: "The human starts each session on the model they want to orchestrate. A session which starts another orchestrating session starts it on the orchestrating model that the started session's instructions name, where they name one" (:2626-2629). Three things are left open for a session that starts another orchestrating session.

1. **No model when none is named.** The rule holds "where they name one". A repository with no record, or a record that gives models to sub-agents only, names no orchestrating model, and the paragraph then gives the started session no model: the starting session's own, the harness's own and a question to the human all fit the text.
2. **No settings in either case.** The paragraph speaks of a model only. A record can give the orchestrating model settings, such as a reasoning effort, and nothing says that the started session runs at them, or what it runs at when the instructions give none.
3. **No word on whether the sub-agent rules apply.** The section's two tables could answer both points, and each is written for a sub-agent. The first decides "each sub-agent" (:2587): with no instruction, "the session's own model" for an agent that is not bundled, and "the harness's own" settings (:2593-2594). The second says how a session reaches a model through what the harness offers, and that the human is told when it offers no way (:2605-2609). The section nowhere says that a started orchestrating session is a sub-agent, so a reader cannot tell whether either table is meant for it.

The `/codereview:fix` subagent that reworded the paragraph for a bot review finding noticed the gap and left it, and a fresh-context agent dry-running the section with an empty record found no sentence to decide by. The text was read at this revision and is silent on all three points. No run is known in which two sessions chose differently.

## Why it matters
A started orchestrating session runs a whole piece of work and starts its own sub-agents, and an agent that is not bundled takes "the session's own model" by default (:2593), so the model it starts on carries down. Where the text is silent, one starting session can pass on its own model and another can leave the harness to choose. Each has followed the section, so the human is not told which model orchestrated. The same holds for settings: a started session can run at the harness's own when the human recorded others for the orchestrating model. How often one session starts another orchestrating session in a repository whose record names no orchestrating model is not known.

## Suggested action
In the last paragraph of `§ Model and settings`, say which model a started orchestrating session runs on when its instructions name none; the starting session's own model would match what the first table gives an agent that is not bundled. Say that its settings are decided the same way as a sub-agent's, and that the session starts it through the table at :2605-2609, which also covers telling the human when the harness cannot reach the model. Check the result with a fresh-context dry run of the section for a session that starts another orchestrating session, once with no record and once with a record that gives the orchestrating model a reasoning effort.

Related: L-environment-instruction-unclear-when-harnesses-nest-Yw1X, open, on which instructions are for a session that one environment starts in another harness, which decides what "the started session's instructions" are. L-model-start-table-no-order-or-child-settings-Inyv, open, on how settings reach a child started through the table at :2605-2609.

## Sightings
- 2027-01-01 — while Q-agent-instructions-review-leftovers-tesQ; context: Q-agent-instructions-review-leftovers-tesQ/bot-review-1/started-session-without-named-model; evidence: a note from the `/codereview:fix` subagent that made 900b171 for finding F1 of the first bot review of PR #198, and an earlier practice run of the item in which a fresh-context agent dry-ran `§ Model and settings` against an empty record, both as the coordinator reported them (read as evidence); checked by worker-leads by reading plugins/spades/docs/FRAMEWORK.md:2570-2629 at this revision in a clean worktree, by a search of `docs/`, `skills/`, both `AGENTS.md` files and both READMEs for another rule on the model of an orchestrating session (none; the paragraph at :2626-2629 is the only one), and by `git diff main...HEAD` on `FRAMEWORK.md`: on main the paragraph's second sentence read "The record names that model so that a session which starts another orchestrating session gives it the same one", which is as silent for a record that names no orchestrating model and on settings, so the gap predates the item; that two sessions would choose differently is inferred and was not run; branch: fix/agent-instructions-review-leftovers; revision: 900b171cb97adf1d57a3c4a9c02d8fe1bbf04c68.

## History
- 2027-01-01 — GitHub mirror created: issue #199 (https://github.com/ChrisFmlyc/spades/issues/199), labels spades:lead + enhancement (both already in the repo); verified by read-back of title, OPEN state, labels and body (title and body identical to the ones sent, Lead ID and context key present, no comment); searches before the create, by Lead ID in titles and by subject, found no earlier issue, and the search by Lead ID after it returns #199 alone; worker-leads for the bot review of PR #198 for Q-agent-instructions-review-leftovers-tesQ, mirror operation run in-worker, dispatch mode degraded (the caller asked for the mirror operations to be done in-worker).
