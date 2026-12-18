---
id: L-first-diff-review-non-answer-passes-AIPC
title: A first fresh-context diff review that returns no complete answer passes the gate in Quick and Evaluate
project: spades-framework
type: security
area: plugins/spades/skills/quick/SKILL.md:103-133 (§ 3. Verify, fresh-context review steps 2-3); plugins/spades/skills/evaluate/reference/diff-review.md:34-45,69-84 (§ 1 step 3, § 3); plugins/spades/agents/review-diff.md:24-26 (`context-mismatch` reply)
effort: small
confidence: medium
status: closed
created: 2026-12-18
discovered_while: P-diff-review-proof-and-dispositions-j2Bl
sightings: 1
promoted_to:
closed_reason: not worth it — the operator runs SPADES alone and does not treat a diff review that returns no complete answer as a defect to fix
github_issue: https://github.com/ChrisFmlyc/spades/issues/151
linear_issue_id:
---

## What
Neither coordinating skill says what to do when the `review-diff` agent's first reply is not a complete answer. `/spades:quick` § 3 (plugins/spades/skills/quick/SKILL.md:108-114) spawns the reviewer with no fallback, and step 3 acts on findings alone, so a failed dispatch or a `{"status": "context-mismatch"}` reply (plugins/spades/agents/review-diff.md:24-26) leaves nothing to stop the item. `/spades:evaluate` falls back when the dispatch fails (skills/evaluate/reference/diff-review.md:43-45), yet a `context-mismatch` reply carries no finding and § 3 maps "no confirmed `important` finding" to PASS (:79-80). The same holds on `main` at bead77c (quick/SKILL.md:103-123; evaluate/SKILL.md:238-269). Both skills name the no-complete-answer case for the second dispatch only (quick/SKILL.md:129; diff-review.md:63-67).

## Why it matters
A review that never ran is recorded as a clean fresh-context review: the Quick item publishes and the `QR` or `QS` row reads PASS. Text planted in a reviewed diff could induce such a reply. Unverified in a live run; a coordinator may notice that the reply lacks the count line and the `spades-diff-review` block.

## Suggested action
Treat a first review with no complete answer as a stop: Quick takes the full loop, and Evaluate re-dispatches with a corrected working context or leaves the row `pending` for the human.

## Sightings
- 2026-12-18 — while P-diff-review-proof-and-dispositions-j2Bl; context: P-diff-review-proof-and-dispositions-j2Bl/evaluation-3; evidence: `pre-existing` finding F8 of the `QS` row (`review-diff` security mode over 7f77f88..d0dbd15) on the Plan's audit trail; re-checked by reading `git show bead77c:plugins/spades/skills/quick/SKILL.md` (lines 103-123), `git show bead77c:plugins/spades/skills/evaluate/SKILL.md` (lines 238-269) and `git show bead77c:plugins/spades/agents/review-diff.md` (line 25), and by searching `plugins/spades` at bead77c for `context-mismatch` (the agent definition alone names it); branch: feat/diff-review-findings-carry-proof; revision: d0dbd15d2337ce81967635cab98dd689ec153c7a.

## History
- 2026-12-18 — GitHub mirror created: issue #151 (https://github.com/ChrisFmlyc/spades/issues/151), labels spades:lead + security (both already in the repo); result verified by read-back of title, OPEN state, labels and body (Lead ID and context key P-diff-review-proof-and-dispositions-j2Bl/evaluation-3 present, body identical to the one sent); find_issue before the create returned no issue and after it returns #151 alone, once the search index caught up (the first re-run, seconds after the create, still returned none); worker-leads completion check for Evaluate, mirror created by worker-github-lead, dispatch mode subagent-dispatch.
- 2026-12-18 — Closed: not worth it — the operator runs SPADES alone and does not treat a diff review that returns no complete answer as a defect to fix. The maintainer decided this on 2026-12-18 and authorised the closure, the GitHub issue included; it covers both halves of the Lead (Quick and Evaluate). Recorded through `/spades:leads --close` by worker-leads in the delivery worktree on feat/diff-review-findings-carry-proof at 2e3ee98affb86a4b01d15bee316b2f05bb81098d.
- 2026-12-18 — GitHub mirror closed: issue #151 (https://github.com/ChrisFmlyc/spades/issues/151) received one comment giving the reason (https://github.com/ChrisFmlyc/spades/issues/151#issuecomment-7853769172) and was closed as not planned; result verified by read-back of state CLOSED, state reason NOT_PLANNED, closed at 2026-12-18T21:25:01Z, labels spades:lead + security kept, and the comment body identical to the one sent (the issue held no comment before it); written by worker-leads through `gh`.
