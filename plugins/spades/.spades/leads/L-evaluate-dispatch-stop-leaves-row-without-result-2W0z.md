---
id: L-evaluate-dispatch-stop-leaves-row-without-result-2W0z
title: A dispatch stop in Evaluate's diff review ends the run with the QR or QS row unreviewed, and Evaluate names no outcome or resume for that run
project: spades-framework
type: bug
area: plugins/spades/skills/evaluate/SKILL.md:63-77 (Step 0 — Fresh run or resume), :255-271 (Step 5, the diff review rows and what follows them); plugins/spades/skills/evaluate/reference/diff-review.md:42-51 (§ 1 step 3, the stop), :80-88 (§ 2, the stop), :104-105 (§ 3, a `pending` row); plugins/spades/docs/FRAMEWORK.md:2650-2652 (§ Dispatch modes, the stop); plugins/spades/skills/loop/SKILL.md:193 (the state that returns to Evaluate)
effort: small
confidence: medium
status: open
created: 2027-01-02
discovered_while: Q-agents-and-models-one-lead-in-sentence-sPdv
sightings: 2
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/205
linear_issue_id:
---

## What
`/spades:evaluate` Step 5 runs the diff review rows through `reference/diff-review.md`. That file has two places where the run stops with a row unreviewed:

- § 1 step 3 (:42-51). With both dispatch modes spent on the row's review, `docs/FRAMEWORK.md § Dispatch modes` decides what follows: "a `degraded` run where that section allows the mode for the reviewer, and the stop it describes where it does not. The stop ends the evaluation with the row unreviewed".
- § 2 (:80-88). When neither mode can start the reviewer for the dispatch that settles disputed findings, and `degraded` is not allowed, "the stop it describes ends the evaluation before the row has a result".

§ Dispatch modes allows `degraded` only for "sub-agents the session's instructions give no model or settings" (:2650-2652), so the stop is reached in a repository whose recorded agent instructions give the diff reviewer a model or settings. c06a5d4 added both stops. `skills/evaluate/SKILL.md` differs from 422ab6d in its version line alone, and was written for one way a diff review row stays `pending`. Three things follow.

1. **Step 5 names no outcome for the stopped run.** It says: "A row it leaves `pending` holds a finding the human decides and joins the Human rows" (:260-261). After the diff review rows it has two branches: "Every row has a result" goes to Step 6, and "A Human row is `pending`" appends the hand-off line and exits (:265-271). A stopped run fits neither: the row has no result and holds no finding. No audit line is named for it, so the Plan's trail ends at the agreed plan, with the other rows' results and the `QR` or `QS` line still `pending`.
2. **Step 0 has no rule for the next run.** Its three cases are no `Evaluation started` since the last `Deliver phase complete`, an `Evaluation started` followed by a hand-off line, and one followed by `Evaluation — verdict:` (:68-77). The stopped run leaves an `Evaluation started` followed by neither line. `/spades:loop` sends that state back to Evaluate (`skills/loop/SKILL.md`:193), and Evaluate does not say whether the next run starts again at Step 1 or runs only the rows still `pending`.
3. **The framework words the stop for a sub-agent that did not start.** § Dispatch modes has the session tell the human "what kept the sub-agent from starting" (:2652). § 1 step 3 also counts a mode as spent "when both dispatches step 4 makes in it return no block" (:43-45), so it reaches the same stop for a reviewer that started in both modes and returned no review block each time, and has the message say "what kept each mode from a complete review" (:48-50). The two passages describe one message differently.

This is a reading of the text. No evaluation was run to a stop.

## Why it matters
The human clears what stopped the run and then runs Evaluate on the Plan again. What that run does depends on how the session reads Step 0. One session can start afresh: a second `Evaluation started`, the verification plan agreed and approved again, and rows run again that already have results. Another can resume at Step 5, find a `pending` `QR` row, and ask the human for a decision on findings that do not exist. Two runs on the same trail can differ, and the trail does not show that the first run stopped or why.

The gate itself is not weakened: nothing in the text maps an unreviewed row to PASS. That a session would choose either path is inferred and was not run. The stop needs recorded instructions that give the diff reviewer a model or settings, and no separate-context mode that completes a review; how often that happens is not known.

## Suggested action
In Step 5, name the stop as a third outcome: an audit line that says which row the run stopped before and why, and an exit with the Plan at `evaluating`. In Step 0, say where the next run starts from that line, for instance at Step 5 with the rows still `pending`. Word the stop's message once: either § Dispatch modes covers a sub-agent that started and returned nothing usable, or `diff-review.md` names its own message for that case. Check the result with a fresh-context dry run of Steps 0 and 5 on a Plan whose trail ends at such a stop.

Related: L-first-diff-review-non-answer-passes-AIPC, closed as not worth it on 2026-12-18, on a first diff review that returns no complete answer and passes the gate. This Lead is about a later rule, the stop c06a5d4 added, and about what Evaluate records and resumes after it. L-bundled-agent-model-harness-cannot-start-S3Vj, open, on which sub-agents the stop and the `degraded` limit cover.

## Sightings
- 2027-01-02 — while Q-agents-and-models-one-lead-in-sentence-sPdv; context: Q-agents-and-models-one-lead-in-sentence-sPdv/bot-review-2/evaluate-stop-without-outcome; evidence: a note from the `/codereview:fix` subagent that made 418a866 in the second round of the bot review of PR #204, reported as noticed and not changed, which the coordinator passed on in one summary with the third round's (read as evidence): Step 5 says a row left `pending` holds a finding the human decides, a stop in `diff-review.md` also ends the evaluation with the row lacking a result, `SKILL.md` names no outcome for that run, and § Dispatch modes words its stop as what kept the sub-agent from starting; checked by worker-leads by `git show 418a866` (the commit adds to § 1 step 3 the stop that "ends the evaluation with the row unreviewed" and counts a mode as spent when two dispatches in it return no block), by `git diff 418a866 c06a5d4` on `skills/evaluate/SKILL.md` (no difference), and by reading `skills/evaluate/SKILL.md`:63-77 and :233-319, `reference/diff-review.md`:1-118, `docs/FRAMEWORK.md`:2645-2665 and `skills/loop/SKILL.md`:187-200 at c06a5d4; what a session does on the next run is inferred and was not run; branch: fix/agents-and-models-one-lead-in-sentence; revision: 418a86663c312e9255d66760429e554614ac2cbb.
- 2027-01-02 — while Q-agents-and-models-one-lead-in-sentence-sPdv; context: Q-agents-and-models-one-lead-in-sentence-sPdv/bot-review-3/evaluate-stop-without-outcome; evidence: a note from the `/codereview:fix` subagent that made 16a44a4 in the third round of the bot review of PR #204, reported as noticed and not changed, in the same summary from the coordinator (read as evidence): a stop in § 2 also ends the evaluation with the row lacking a result, and Step 0's resume rules do not cover that state; checked by worker-leads by `git show 16a44a4` (the commit adds § 2's stop, which "ends the evaluation before the row has a result", a second stop that a second subagent wrote at a later revision), by `git diff 16a44a4 c06a5d4` on `skills/evaluate/SKILL.md` (no difference), and by the reading at c06a5d4 that the first sighting names; branch: fix/agents-and-models-one-lead-in-sentence; revision: 16a44a4c17e610e33d7744ff8122a34ab5267382.

## History
- 2027-01-02 — GitHub mirror created: issue #205 (https://github.com/ChrisFmlyc/spades/issues/205), labels spades:lead + bug (both already in the repo); verified by read-back of title, OPEN state, labels and body (title and body identical to the ones sent, Lead ID and both context keys present, no comment); searches before the create, by Lead ID in titles and by subject, found no earlier issue, and the search by Lead ID after it returns #205 alone; worker-leads after the merge of PR #204 for Q-agents-and-models-one-lead-in-sentence-sPdv, mirror operation run in-worker, dispatch mode degraded (the caller asked for the mirror operations to be done in-worker).
