---
id: L-setup-accepts-conflicting-drafted-instructions-usW2
title: Setup compares no drafted agent instruction with another, so it records two that give one environment different models or settings without a note
project: spades-framework
type: enhancement
area: plugins/spades/skills/setup/reference/agent-instructions.md:46-57 (§ 1, when the record and the section agree, and the table of what is found), :72-89 (§ 3 — The draft, what goes in it and what its note names), :106-112 (§ 4, the question and its options)
effort: small
confidence: medium
status: open
created: 2027-01-01
discovered_while: Q-agent-instructions-review-leftovers-tesQ
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/201
linear_issue_id:
---

## What
`skills/setup/reference/agent-instructions.md` makes one comparison: the record in `.spades/config` against the section in `AGENTS.md`. "The two agree when both are absent, or when they hold the same instructions in the same order" (:46-47), and the table asks the human which stands when they differ (:57). No step compares the instructions of one list with each other.

- § 3 puts everything the description says in the draft (:72-76), one full sentence per instruction, each naming its own environment where the description gives different environments different instructions (:77-81).
- The note beside the draft names two things: a key, token or password left out (:82-84), and an instruction that gives a sub-agent a tool its bundled agent lacks (:85-89).
- § 4 shows the draft and the note and asks *Record these agent instructions?* (:106-112).

So a draft can hold two instructions that give the same sessions the same thing differently, and setup shows it with no note:

```
- In T3 Code, sub-agents run on model A.
- In T3 Code, sub-agents run on model B.
```

The text allows this pair by three routes: a description that says both in different places; **Change something** at § 4, where the human adds an instruction and the redraft keeps the one it was meant to replace; and **The section** at § 1 (:57), which takes a hand-edited section as the description. **Keep** and **The record** return the record word for word (:56-57), so a pair already recorded stays.

The same holds for a pair of one instruction for an environment and one for every session. A rule on which of those two holds would settle that pair for a session. It would not settle the pair above, whose two instructions name the same environment.

CodeRabbit named setup's side of this in its third review of pull request #198, and the `/codereview:fix` subagent that answered it reported it as noticed and left unchanged. Both were read as evidence and checked against the file. No setup run is known to have recorded such a pair.

## Why it matters
`docs/FRAMEWORK.md § Model and settings` starts a sub-agent on "That model" when the session's instructions give one (:2591-2593). With two, a session has no rule to choose by, so two sessions reading the same record can start the same sub-agent on different models or at different settings, and the human is not told. The human confirmed the list at § 4, so the record looks settled. The section is short enough that a person may see the pair for themselves, and a description rarely says two things about one sub-agent, so how often this happens is not known; the route through **Change something** is the likelier one.

## Suggested action
Have the note in § 3 also name each pair of drafted instructions that give the same sessions the same thing differently: the orchestrating model, a sub-agent's model, or a setting. The human then sees the pair beside the draft at § 4 and can answer **Change something**. Settle with the rule on which instruction holds (L-no-rule-when-scoped-and-unscoped-instructions-differ-VvxJ) whether a pair of one environment's instruction and one for every session belongs in the note: where the environment's instruction holds, that pair is an exception the human meant. Check the result with a dry run of Step 7 on a description that gives one environment's sub-agents two models.

Related: L-no-rule-when-scoped-and-unscoped-instructions-differ-VvxJ, open, on the missing rule for a session that has both kinds of instruction. L-tools-note-names-no-test-for-covered-agent-cWs9, open, on the other thing the same note names. L-no-eval-case-for-setup-svT3, open, on there being no eval case to run for a change to setup.

## Sightings
- 2027-01-01 — while Q-agent-instructions-review-leftovers-tesQ; context: Q-agent-instructions-review-leftovers-tesQ/bot-review-3/setup-accepts-conflicting-drafted-instructions; evidence: CodeRabbit's finding in its third review of PR #198 (https://github.com/ChrisFmlyc/spades/pull/198#discussion_r5114579335), which says that setup's check compares the record with the `AGENTS.md` section only and that its draft rule does not reject two orchestrating-model instructions for one environment, and the note of the `/codereview:fix` subagent that answered it, as the coordinator passed it on (both read as evidence): "setup compares the record with the AGENTS.md section only and does not ask about two drafted instructions that give one environment different models or settings, including two of the same scope, which no precedence rule between scoped and unscoped would settle"; checked by worker-leads by reading plugins/spades/skills/setup/reference/agent-instructions.md:1-139 and plugins/spades/skills/setup/SKILL.md (Step 7) at this revision (both unmodified in the worktree): § 1 compares the record with the section, § 3's note names a key left out and a tool grant, § 4 asks one question, and no line compares two instructions of one list; by a search of the open and closed Leads and of the repository's issues for this mechanism (none; the Leads on this file cover a removed key, the tools note and the lead-in); that a setup run would record such a pair is read from the text and was not run; branch: chore/ship-agent-instructions-review-leftovers; revision: 1ec7ec0fc99d158bc1fe392403fc2a7f3104549c.

## History
- 2027-01-01 — GitHub mirror created: issue #201 (https://github.com/ChrisFmlyc/spades/issues/201), labels spades:lead + enhancement (both already in the repo); verified by read-back of title, OPEN state, labels and body (title and body identical to the ones sent, Lead ID and context key present, no comment); searches before the create, by Lead ID in titles and by subject, found no earlier issue, and the search by Lead ID after it returns #201 alone; worker-leads for the close-out of Q-agent-instructions-review-leftovers-tesQ, on the out-of-scope notes from the third round of the bot review of PR #198, mirror operation run in-worker, dispatch mode degraded (the caller asked for the mirror operations to be done in-worker).
