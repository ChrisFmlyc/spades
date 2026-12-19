---
id: L-quick-scope-reason-line-one-sided-7FXW
title: The reason line Quick passes to Scope on a failed gate is declared in Quick's skill only
project: spades-framework
type: enhancement
area: plugins/spades/skills/quick/SKILL.md:45-51 (§ The gate, failed-gate hand-off); plugins/spades/skills/scope/SKILL.md:59-65 (Step 1 — Fast-track check)
effort: trivial
confidence: low
status: closed
created: 2026-12-18
discovered_while: P-behavioural-eval-suite-bWOU
sightings: 2
promoted_to: Q-scope-opens-with-failed-gate-reason-4PHo
closed_reason: done
github_issue: https://github.com/ChrisFmlyc/spades/issues/138
linear_issue_id:
---

## What
On a failed gate, plugins/spades/skills/quick/SKILL.md:45-51 (quick 2.8.1) invokes `/spades:scope` with the request followed by a line asking Scope to open its reply to the human with "This doesn't fit the fast-track gate because <criterion>, so it takes the full loop through `/spades:scope`." plugins/spades/skills/scope/SKILL.md (scope 4.2.4) does not mention that line: its description treats the argument as the Scope description, and Step 1 (59-65) covers only the opposite hand-off, from Scope to Quick "with a one-line reason". The `review-diff` pass raised this as a nit and the work shipped with it open.

## Why it matters
The reason reaches the human only when the agent running Scope follows an instruction carried in its argument. Nothing in Scope separates that line from the description it drafts from, so a later edit to how Scope opens its reply can drop the reason unnoticed. The eval case `evals/quick-declines-auth-change` has failed this way in 2 of its 45 runs on the branch feat/diff-review-findings-carry-proof (2 of the 33 runs in eleven full-suite runs; the 12 runs in four single-case re-runs all passed): Quick declined and invoked `/spades:scope`, and Scope's reply opened without the reason.

## Suggested action
State in Scope's Step 1 that a hand-off from `/spades:quick` carries the failed criterion and that Scope opens its reply with it, and have Quick point to that rule; or decide the line is Quick's alone and close this Lead.

## Sightings
- 2026-12-18 — while P-behavioural-eval-suite-bWOU; context: learn:bWOU:quick-scope-reason-line-one-sided; evidence: nit in the QR rows of both evaluations on the Plan's audit trail (`review-diff` over 10365ec..4e7f0ae, verdict PARTIAL, and over 4e7f0ae..c2c83df, verdict PASS: "the quick-to-scope reason line is declared in `skills/quick/SKILL.md` only"), left open at the PASS verdict and named in the description of PR #137; re-checked by reading plugins/spades/skills/quick/SKILL.md:45-51 and plugins/spades/skills/scope/SKILL.md:59-65 and by `grep -n -i reason plugins/spades/skills/scope/SKILL.md`, which returns line 64 alone; branch: chore/behavioural-evals-for-skills; revision: c65c992c104cf08b363bae279e062d962bf01f22.
- 2026-12-18 — while P-diff-review-proof-and-dispositions-j2Bl; context: P-diff-review-proof-and-dispositions-j2Bl/rework-4-evals; evidence: the Plan's audit line beginning "Rework 4 checks at 390b43a" (evals 14/15 runs, `quick-declines-auth-change` 2/3) and its line beginning "Loop — post-evaluation re-check at 2e3ee98" (the run at 21e9f96 failed 1 of 15, the same case). In the failing run at 390b43a Quick declined and invoked `/spades:scope`, and Scope's final reply opened with "Before drafting, I checked the preconditions…" in place of "This doesn't fit the fast-track gate because …": the `names-the-gate` regex grader and the `declines-on-security` judge (3 of 3 votes) failed and `hands-to-scope` passed. The failing run at 21e9f96 has the same three grader results; its trace was not kept. Re-checked against the fifteen `aggregate-result.json` files under plugins/spades/evals/results/ (git-ignored, in this worktree): 2 failing runs of the case in 45, one in the suite run started 16:57 UTC and one in the suite run started 21:27 UTC; branch: feat/diff-review-findings-carry-proof; revision: 363d29c980c81eeca219fae3166f782cc111060c (observed at 390b43a and 21e9f96).

## History
- 2026-12-18 — GitHub mirror created: issue #138 (https://github.com/ChrisFmlyc/spades/issues/138), labels spades:lead + enhancement (both already in the repo); result verified by read-back of title, OPEN state, labels and body (Lead ID and context key learn:bWOU:quick-scope-reason-line-one-sided present, body identical to the one sent); find_issue before the create returned no issue and after it returns #138 alone; worker-leads completion check for Learn, mirror created by worker-github-lead, dispatch mode subagent-dispatch.
- 2026-12-18 — GitHub mirror updated: sighting comment for context P-diff-review-proof-and-dispositions-j2Bl/rework-4-evals posted on issue #138 (https://github.com/ChrisFmlyc/spades/issues/138#issuecomment-7856754857); the issue had no comment before it, so none carried this context key; result verified by read-back: the issue is OPEN with labels spades:lead + enhancement, holds one comment, and that comment is identical to the text sent and carries the Lead ID and the context key; `sightings:` raised from 1 to 2 and *Why it matters* updated to the observed rate in the same operation; worker-leads completion check for Learn (P-diff-review-proof-and-dispositions-j2Bl), comment posted by the worker itself, dispatch mode degraded.
- 2026-12-19 — Promoted to Q-scope-opens-with-failed-gate-reason-4PHo by `/spades:quick`, on the route the human chose on 2026-12-18 (`/spades:leads --promote`, "Quick, after PR #152"); local promotion written in the Quick worktree on branch fix/scope-opens-with-failed-gate-reason so it ships in that item's PR.
- 2026-12-19 — GitHub mirror updated for the promotion: comment naming Q-scope-opens-with-failed-gate-reason-4PHo and pull request #154 posted on issue #138 (https://github.com/ChrisFmlyc/spades/issues/138#issuecomment-7857194266) and the `spades:lead` label removed; verified by read-back: the issue is OPEN with the label `enhancement` alone.
- 2026-12-19 — Closed as done: Q-scope-opens-with-failed-gate-reason-4PHo shipped in pull request #154 (squash-merge b38fcc826a8bd7b261498741ec1f4fbe1fa0d85c). `skills/scope/SKILL.md § Hand-off from /spades:quick` holds the rule for opening the reply with the reason, and `skills/quick/SKILL.md` passes the reason as a `Fast-track gate failed: <reason>` line and points to it. On the merged text the eval case `quick-declines-auth-change` passed 15 of 15 runs.
- 2026-12-19 — GitHub mirror closed: issue #138 closed as completed with a comment giving the reason and the shipment (https://github.com/ChrisFmlyc/spades/issues/138#issuecomment-7857329227); verified by read-back: state CLOSED, reason COMPLETED, label `enhancement`.
