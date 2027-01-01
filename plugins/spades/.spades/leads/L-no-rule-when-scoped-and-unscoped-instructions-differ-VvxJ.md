---
id: L-no-rule-when-scoped-and-unscoped-instructions-differ-VvxJ
title: No rule says which agent instruction holds when one for an environment and one for every session give a session different models or settings
project: spades-framework
type: enhancement
area: plugins/spades/docs/FRAMEWORK.md:2582-2585 (§ Model and settings, which instructions are for a session), :2587-2594 (the sentence and the table on each sub-agent's model and settings), :2626-2630 (the last paragraph, on the orchestrating model); plugins/spades/skills/setup/reference/agent-instructions.md:130-132 (§ 5, the lead-in as written, "each holds wherever it applies")
effort: small
confidence: medium
status: open
created: 2027-01-01
discovered_while: Q-agent-instructions-review-leftovers-tesQ
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/200
linear_issue_id:
---

## What
`docs/FRAMEWORK.md § Model and settings` says which of the recorded agent instructions are a session's: "One that says where it holds, as in "In T3 Code, …", is for the sessions running there; any other is for every session" (:2584-2585). A session running in T3 Code therefore has two kinds of instruction at once: those that name T3 Code, and those that name no environment. The section then decides three things from "the session's instructions" as if they gave each thing once:

- A sub-agent's model: "When the session's instructions give one", "That model" (:2591-2593).
- A sub-agent's settings: "Those settings" (:2594).
- The orchestrating model of a started session: "the orchestrating model that the started session's instructions name, when they name one" (:2627-2629).

Nothing says which instruction holds when two of a session's instructions give the same thing differently. Take a record that holds:

```
- Sub-agents run on model A.
- In T3 Code, sub-agents run on model B.
```

Both are for a session running in T3 Code. The table gives it "That model" and there are two. The text supports three readings: the instruction that names the environment holds, as the narrower one; the later one in the list holds; the earlier one holds. The lead-in that setup writes above the instructions in `AGENTS.md` says of them that "each holds wherever it applies" (`skills/setup/reference/agent-instructions.md:131`), which gives both the same standing.

Setup produces this shape. Its § 3 keeps everything the human said and, where the description gives different environments different instructions, has each instruction name its own (`agent-instructions.md:77-81`), so a human who describes a general rule and one environment's exception gets one instruction of each kind.

CodeRabbit raised the point for the orchestrating model in its third review of pull request #198. The `/codereview:fix` subagent that answered it reported that the gap is wider than that sentence and predates the pull request: it covers a sub-agent's model and settings as well. Both were read as evidence and checked against the files. No run is known in which two sessions chose differently.

## Why it matters
The instruction a session takes decides the model and the settings its sub-agents run on, and the model a started orchestrating session runs on. Two sessions in the same environment, reading the same record, can each take a different one of the pair and each has followed the section, so the human is not told. A human who records a general rule and an exception for one environment most likely means the exception to hold there; a session that takes the general rule runs that environment's work on a model the human did not choose for it, at a different cost or quality. An agent may well prefer the narrower instruction by ordinary reading, so how often a session takes the other one is not known, and neither is how often a record holds such a pair.

## Suggested action
In the paragraph at :2582-2585, say which instruction holds when two of a session's instructions give the same thing differently, for a sub-agent's model, its settings and the orchestrating model alike: for example, that an instruction naming the session's environment holds over one for every session. Say in the same place what a session does with two instructions of the same kind that differ. Bring the lead-in in setup's § 5 ("each holds wherever it applies") into agreement with that rule. Check the result with a fresh-context dry run of the section for a session running in T3 Code against the two-instruction record above, once for a sub-agent's model and once for the orchestrating model.

Related: L-environment-instruction-unclear-when-harnesses-nest-Yw1X, open, on where a session runs when one environment starts another harness, and on which of two environments' instructions holds there; the two rules belong in the same paragraph and are best written together. L-setup-accepts-conflicting-drafted-instructions-usW2, open, on setup recording such a pair without a note. L-started-orchestrating-session-model-unnamed-Riw2, open, on the settings of a started orchestrating session.

## Sightings
- 2027-01-01 — while Q-agent-instructions-review-leftovers-tesQ; context: Q-agent-instructions-review-leftovers-tesQ/bot-review-3/scoped-and-unscoped-instruction-differ; evidence: CodeRabbit's finding in its third review of PR #198 (https://github.com/ChrisFmlyc/spades/pull/198#discussion_r5114579335), on the orchestrating model, and the note of the `/codereview:fix` subagent that answered it, as the coordinator passed it on (both read as evidence): "no rule says which instruction holds when a scoped and an unscoped instruction that both apply to a session give different models or settings; this is pre-existing on main and covers sub-agent model, sub-agent settings and the orchestrating model"; checked by worker-leads by reading plugins/spades/docs/FRAMEWORK.md:2570-2630 and plugins/spades/skills/setup/reference/agent-instructions.md:1-139 at this revision (both files unmodified in the worktree), by a search of `docs/`, `skills/`, `agents/`, both `AGENTS.md` files and both READMEs for a rule on which of two instructions holds (none), and by reading the section at this revision's parent, before PR #198, where the sentence on which sessions an instruction is for reads the same and the table gave "That model" when "One of those instructions names it", so the gap predates the item; matched against L-environment-instruction-unclear-when-harnesses-nest-Yw1X and kept apart from it, because that Lead's mechanism is where a session runs when harnesses nest and this pair differs in a session whose environment is not in doubt; that two sessions would choose differently is inferred and was not run; branch: chore/ship-agent-instructions-review-leftovers; revision: 1ec7ec0fc99d158bc1fe392403fc2a7f3104549c.

## History
- 2027-01-01 — GitHub mirror created: issue #200 (https://github.com/ChrisFmlyc/spades/issues/200), labels spades:lead + enhancement (both already in the repo); verified by read-back of title, OPEN state, labels and body (title and body identical to the ones sent, Lead ID and context key present, no comment); searches before the create, by Lead ID in titles and by subject, found no earlier issue, and the search by Lead ID after it returns #200 alone; worker-leads for the close-out of Q-agent-instructions-review-leftovers-tesQ, on the out-of-scope notes from the third round of the bot review of PR #198, mirror operation run in-worker, dispatch mode degraded (the caller asked for the mirror operations to be done in-worker).
