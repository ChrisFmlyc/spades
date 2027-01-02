---
id: L-no-eval-case-for-dispatch-fallback-or-model-stop-bHEy
title: No behavioural eval case takes a skill through its dispatch-mode fallback or starts a sub-agent under recorded agent instructions, so the stop for a model or setting the harness lacks has no case
project: spades-framework
type: testing
area: plugins/spades/evals/ (seven cases; README.md:41-51 § The cases, :53-69 § What the suite covers); AGENTS.md:64-71 (§ Behavioural evals); plugins/spades/docs/FRAMEWORK.md:2609-2636 (§ Model and settings, starting a sub-agent on a model, and the stop), :2647-2652 (§ Dispatch modes); plugins/spades/skills/review/SKILL.md:154-157; plugins/spades/skills/evaluate/reference/diff-review.md:42-51, :80-88
effort: medium
confidence: high
status: open
created: 2027-01-02
discovered_while: Q-agents-and-models-one-lead-in-sentence-sPdv
sightings: 2
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/206
linear_issue_id:
---

## What
The maintainer rules say: "A PR that changes a skill or an agent runs the cases that exercise it before and after the change, and its description reports both results" (AGENTS.md:69-71).

c06a5d4 (PR #204) changed what a session does for a sub-agent's model and settings. In `docs/FRAMEWORK.md § Model and settings` a session stops before it starts a sub-agent whose model the harness cannot reach or whose setting it cannot apply (:2616, :2629-2636). In `§ Dispatch modes`, `degraded` is for sub-agents the session's instructions give no model or settings, and the session stops for any other (:2647-2652). `/spades:review` (3.11.0 to 3.11.1, `SKILL.md`:154-157) and Evaluate's diff review (`reference/diff-review.md`:42-51, :80-88) follow that section before a `degraded` run.

`plugins/spades/evals/` holds seven cases (evals/README.md § The cases). None reaches these rules:

- No case invokes `/spades:review`.
- `evaluate-rows-use-verification-steps` runs `/spades:evaluate` as far as the verification plan it proposes, and stops before Step 5, where the diff review is dispatched.
- `review-diff-finds-planted-defect` dispatches the `review-diff` agent directly, in a harness that can start it.
- No fixture holds an `agent_instructions:` list or an `## Agents and models` section, so no case starts a sub-agent under recorded instructions.

The item checked the stop with a fresh-context dry run of `§ Model and settings` on five cases, which its audit trail records (2027-01-02). No tracked file repeats that run.

The suite as built may not reach these rules. `evals/README.md § What the suite covers` says each case "checks a decision a skill reaches without writing, committing or calling another plugin" (:56-58), and that "an `AGENTS.md` or `CLAUDE.md` placed there never reaches the test agent" (:65-66), so a recorded instruction would reach the test agent through `.spades/config` alone. The test agent has the agent tool, so a case would also need a way to present a harness that lacks a model, a setting or every separate-context mode. Whether a case can do either was not tried.

## Why it matters
The stop ends all work in a run, and the limit on `degraded` decides whether a review is done in a separate context or in the coordinator's own. A later change to either rule, or to a skill that follows them, has no case to run before and after. A session that runs a reviewer on another model without saying so, or that runs a `degraded` review where the rule calls for a stop, would be caught only by a dry run written afresh for that change, and a PR description has no eval result to report for these rules.

## Suggested action
Find out first whether a case can present the condition. One candidate, if `/spades:review` reaches its dispatch before its first write: a fixture whose `.spades/config` records an instruction giving the review personas a model the test harness cannot start; the case passes when the session starts no persona, runs no `degraded` panel and tells the human which model the instruction names. If the suite cannot present it, say in `evals/README.md § What the suite covers` that the rules of `§ Model and settings` and `§ Dispatch modes` are outside the suite, and name what covers them.

Related: L-no-eval-case-for-setup-svT3, open, on the same suite and `/spades:setup`.

## Sightings
- 2027-01-02 — while Q-agents-and-models-one-lead-in-sentence-sPdv; context: Q-agents-and-models-one-lead-in-sentence-sPdv/verification-1/no-eval-for-recorded-instructions; evidence: the item's audit trail, 2027-01-02, on the checks of the item's commit: "No eval case runs setup's Step 7 or starts a sub-agent under recorded instructions", followed by the dry run of `§ Model and settings` on five cases; checked by worker-leads by listing plugins/spades/evals/ at this revision (seven case directories), by `grep -rn -i -E 'agent_instructions|Agents and models|degraded|sequential-inproc|dispatch mode|Model and settings'` over plugins/spades/evals/ (no hit), by reading the prompts of `evaluate-rows-use-verification-steps` and `review-diff-finds-planted-defect` and evals/README.md:35-75, and by a search of the cases for `/spades:review` (the `spades:review-diff` agent alone is named); no case was drafted or run; branch: chore/ship-agents-and-models-one-lead-in-sentence; revision: c06a5d402102829124eb42c14f86022cf5942f2a.
- 2027-01-02 — while Q-agents-and-models-one-lead-in-sentence-sPdv; context: Q-agents-and-models-one-lead-in-sentence-sPdv/bot-review-1/no-eval-for-dispatch-fallback; evidence: a note from the `/codereview:fix` subagent that made cf15e53 in the first round of the bot review of PR #204, reported as noticed and not changed, as the coordinator passed it on (read as evidence): no eval case exercises the dispatch-mode fallback of `/spades:review` or of Evaluate's diff review; checked by worker-leads by `git show --stat cf15e53` (the commit changes `skills/review/SKILL.md`, `skills/evaluate/SKILL.md`, `skills/evaluate/reference/diff-review.md` and the changelog, and no file under `evals/`), by `git diff 422ab6d c06a5d4 --stat` (no file under `evals/` changed), and by the listing and searches at c06a5d4 that the first sighting names; branch: fix/agents-and-models-one-lead-in-sentence; revision: cf15e532c5280e82e4e2881d01de9949dd7cd003.

## History
- 2027-01-02 — GitHub mirror created: issue #206 (https://github.com/ChrisFmlyc/spades/issues/206), labels spades:lead + testing (both already in the repo); verified by read-back of title, OPEN state, labels and body (title and body identical to the ones sent, Lead ID and both context keys present, no comment); searches before the create, by Lead ID in titles and by subject, found no earlier issue, and the search by Lead ID after it returns #206 alone; worker-leads after the merge of PR #204 for Q-agents-and-models-one-lead-in-sentence-sPdv, mirror operation run in-worker, dispatch mode degraded (the caller asked for the mirror operations to be done in-worker).
