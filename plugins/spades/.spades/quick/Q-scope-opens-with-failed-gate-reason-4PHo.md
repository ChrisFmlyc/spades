---
id: Q-scope-opens-with-failed-gate-reason-4PHo
id_suffix: 4PHo
project: spades-framework
title: "Scope opens its reply with the reason Quick failed the fast-track gate"
type: tweak
status: shipped
pr_url: https://github.com/ChrisFmlyc/spades/pull/154
branch: fix/scope-opens-with-failed-gate-reason
delivery: ai
created: 2026-12-19
updated: 2026-12-19
---

# Scope opens its reply with the reason Quick failed the fast-track gate

## What
`/spades:scope` states that a hand-off from `/spades:quick` gives the reason the fast-track gate failed and that its first reply opens with that reason; `/spades:quick` passes the reason as a `Fast-track gate failed: <reason>` line and points to that rule.

## Why
Promoted from Lead L-quick-scope-reason-line-one-sided-7FXW (issue #138): the reason reached the human only when the agent running Scope followed an instruction carried in its argument, and the eval case `quick-declines-auth-change` failed 2 of 45 runs because Scope's reply opened without it.

## Change
`skills/scope/SKILL.md` gains a section ahead of Pre-Flight, § Hand-off from `/spades:quick`: an argument that carries a `Fast-track gate failed: <reason>` line is a hand-off from Quick, and the first reply to the human, a Pre-Flight stop included, opens with "This doesn't fit the fast-track gate because <reason>, so it takes the full loop through `/spades:scope`." `skills/quick/SKILL.md`'s failed-gate paragraph passes that line in place of an instruction to Scope, with the reason worded as what the change does and the criterion it fails, or as what Step 3's diff review left open, and points to Scope's section. Scope 4.2.4 → 4.2.5, quick 2.9.0 → 2.9.1, plugin 6.15.1 → 6.15.2.

## Gate Check (retrospective)
- [x] Single concern
- [x] ≤ 50 LoC changed
- [x] One file / tight cluster
- [x] No new dependencies
- [x] No schema or migration changes
- [x] No architectural changes
- [x] No security-sensitive code
- [x] No public API or interface breaking changes
- [x] Revertible as one commit
- [x] Existing tests cover the area

## Audit Trail
- 2026-12-19: Quick-path opened. Type: tweak. Branch: fix/scope-opens-with-failed-gate-reason. Delivery: ai. Diff review: 0 important, 1 nit, 1 pre-existing, 0 unconfirmed (995f898..the item's commit before this review record, second review); first review 0 important, 1 nit, 0 pre-existing, 2 unconfirmed; F1 nit taken: the item's commit; F2 nit and F3 pre-existing fixed in the item's commit after the second review, in text no reviewer has read since.
    - U1 unconfirmed `plugins/spades/skills/scope/SKILL.md:32-74`, `plugins/spades/evals/_fixture/repo/.spades/config`, `plugins/spades/evals/_fixture/repo/INTENT.md` the rule sat in Step 1, after the Pre-Flight step it governs, so a Pre-Flight stop could be written before the rule was reached — the item's commit moves the rule ahead of Pre-Flight
    - U2 unconfirmed `plugins/spades/skills/quick/SKILL.md:45-69`, `:143-148`, `plugins/spades/skills/scope/SKILL.md:67-71`, `plugins/spades/docs/FRAMEWORK.md:1406-1416` the hand-off line might not be the argument's last line when Quick adds its review record — the item's commit makes Scope's test an argument that carries the line
- 2026-12-19: Checks on the item's commit: lints pass (7 checks, scm-snippets 52/0); evals 5/5 cases, 15/15 runs, and `quick-declines-auth-change` 12/12 in four further runs of the case; skillspector scope 0 static and 2 LLM (LOW, on the description and Step 7, text this item leaves as it is; `main` 0 static and 2 LLM), quick 0 static and 0 LLM (`main` the same).
- 2026-12-19: Promotes L-quick-scope-reason-line-one-sided-7FXW (issue #138), on the route the human chose.
- 2026-12-19: PR opened: https://github.com/ChrisFmlyc/spades/pull/154.
- 2026-12-19: Shipped (github). PR: https://github.com/ChrisFmlyc/spades/pull/154. Merge: b38fcc826a8bd7b261498741ec1f4fbe1fa0d85c. Merged by: ChrisFmlyc.
