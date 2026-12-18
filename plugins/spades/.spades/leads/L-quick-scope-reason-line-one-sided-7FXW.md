---
id: L-quick-scope-reason-line-one-sided-7FXW
title: The reason line Quick passes to Scope on a failed gate is declared in Quick's skill only
project: spades-framework
type: enhancement
area: plugins/spades/skills/quick/SKILL.md:45-51 (§ The gate, failed-gate hand-off); plugins/spades/skills/scope/SKILL.md:59-65 (Step 1 — Fast-track check)
effort: trivial
confidence: low
status: open
created: 2026-12-18
discovered_while: P-behavioural-eval-suite-bWOU
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/138
linear_issue_id:
---

## What
On a failed gate, plugins/spades/skills/quick/SKILL.md:45-51 (quick 2.8.1) invokes `/spades:scope` with the request followed by a line asking Scope to open its reply to the human with "This doesn't fit the fast-track gate because <criterion>, so it takes the full loop through `/spades:scope`." plugins/spades/skills/scope/SKILL.md (scope 4.2.4) does not mention that line: its description treats the argument as the Scope description, and Step 1 (59-65) covers only the opposite hand-off, from Scope to Quick "with a one-line reason". The `review-diff` pass raised this as a nit and the work shipped with it open.

## Why it matters
The reason reaches the human only when the agent running Scope follows an instruction carried in its argument. Nothing in Scope separates that line from the description it drafts from, so a later edit to how Scope opens its reply can drop the reason unnoticed. No failure has been observed: the eval case `evals/quick-declines-auth-change` passed in every run.

## Suggested action
State in Scope's Step 1 that a hand-off from `/spades:quick` carries the failed criterion and that Scope opens its reply with it, and have Quick point to that rule; or decide the line is Quick's alone and close this Lead.

## Sightings
- 2026-12-18 — while P-behavioural-eval-suite-bWOU; context: learn:bWOU:quick-scope-reason-line-one-sided; evidence: nit in the QR rows of both evaluations on the Plan's audit trail (`review-diff` over 10365ec..4e7f0ae, verdict PARTIAL, and over 4e7f0ae..c2c83df, verdict PASS: "the quick-to-scope reason line is declared in `skills/quick/SKILL.md` only"), left open at the PASS verdict and named in the description of PR #137; re-checked by reading plugins/spades/skills/quick/SKILL.md:45-51 and plugins/spades/skills/scope/SKILL.md:59-65 and by `grep -n -i reason plugins/spades/skills/scope/SKILL.md`, which returns line 64 alone; branch: chore/behavioural-evals-for-skills; revision: c65c992c104cf08b363bae279e062d962bf01f22.

## History
- 2026-12-18 — GitHub mirror created: issue #138 (https://github.com/ChrisFmlyc/spades/issues/138), labels spades:lead + enhancement (both already in the repo); result verified by read-back of title, OPEN state, labels and body (Lead ID and context key learn:bWOU:quick-scope-reason-line-one-sided present, body identical to the one sent); find_issue before the create returned no issue and after it returns #138 alone; worker-leads completion check for Learn, mirror created by worker-github-lead, dispatch mode subagent-dispatch.
