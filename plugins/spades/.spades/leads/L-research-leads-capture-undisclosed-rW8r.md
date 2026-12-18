---
id: L-research-leads-capture-undisclosed-rW8r
title: Research's description and its "ephemeral" statement omit the mandatory Leads capture, which can publish an issue
project: spades-framework
type: security
area: plugins/spades/skills/research/SKILL.md:3,75-77,98-106
effort: small
confidence: medium
status: open
created: 2026-12-18
discovered_while: P-context-budget-lint-and-trims-zthj
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/143
linear_issue_id:
---

## What
plugins/spades/skills/research/SKILL.md:3 describes the skill as research plus an optional, consented Linear post. Lines 98-106 make a Leads capture mandatory after every run, and with `scm: github` or `scm: gitlab` that capture publishes each Lead as an issue (plugins/spades/skills/leads/SKILL.md § 5). Lines 75-77 call research output "ephemeral by design". `skillspector scan` with its LLM pass reports SDI-4 MEDIUM on lines 75-77 and SDI-1 MEDIUM on lines 98-106, on main at 4c07f30 and on the branch.

## Why it matters
A human or agent choosing the skill from its description expects a report and nothing kept, while a run can also write `.spades/leads/` records and open issues on the configured host. Scanner findings are LLM-judged, so the severity is uncertain.

## Suggested action
State the Leads capture in the description, within the 500-character budget, and reword lines 75-77 so "ephemeral" covers the report alone.

## Sightings
- 2026-12-18 — while P-context-budget-lint-and-trims-zthj; context: evaluate:zthj:skillspector:research-leads-capture-undisclosed; evidence: Evaluate row C8, `skillspector scan` of plugins/spades/skills/research/ with the LLM pass on main at 4c07f30 (score 14/100) and on the branch (21/100, adding a low-confidence SQP-2 on the same lines), scanner output as Evaluate reported it; re-checked by reading plugins/spades/skills/research/SKILL.md:3,75-77,98-106, which are the same on main apart from the description line the Plan trimmed (neither version mentions the capture); branch: refactor/skill-and-rules-context-budgets; revision: 68d79672b58331cd9e3789080412c045997318a4.

## History
- 2026-12-18 — GitHub mirror created: issue #143 (https://github.com/ChrisFmlyc/spades/issues/143), labels spades:lead + security (label security created in the repo before the wave); result verified by read-back of title, OPEN state, labels and body (Lead ID and context key evaluate:zthj:skillspector:research-leads-capture-undisclosed present, body identical to the one sent); find_issue before the create returned no issue and after it returns #143 alone; worker-leads completion check for Evaluate, mirror created by worker-github-lead, dispatch mode subagent-dispatch.
