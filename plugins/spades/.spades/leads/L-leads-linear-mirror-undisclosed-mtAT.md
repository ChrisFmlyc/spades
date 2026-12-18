---
id: L-leads-linear-mirror-undisclosed-mtAT
title: Leads' description names the GitHub and GitLab issues and omits the Linear mirror
project: spades-framework
type: security
area: plugins/spades/skills/leads/SKILL.md:3,150-157
effort: trivial
confidence: low
status: open
created: 2026-12-18
discovered_while: P-context-budget-lint-and-trims-zthj
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/144
linear_issue_id:
---

## What
plugins/spades/skills/leads/SKILL.md:150-157 publishes every Lead to each configured tracker, including a Linear issue when `backend: linear`. The description at line 3 names the GitHub or GitLab issue alone. `skillspector scan` with its LLM pass reports SDI-1 LOW on those lines, on main at 4c07f30 and on the branch; the scanner's own LLM reviewer disagreed with the finding.

## Why it matters
With `backend: linear`, a capture writes to a third-party tracker the description leaves out. The risk is low: the Linear backend is an explicit configuration choice, and the scanner's reviewer rejected the finding.

## Suggested action
Add the Linear mirror to the description's publishing sentence if it fits the 500-character budget, or close this Lead as designed.

## Sightings
- 2026-12-18 — while P-context-budget-lint-and-trims-zthj; context: evaluate:zthj:skillspector:leads-linear-mirror-undisclosed; evidence: Evaluate row C8, `skillspector scan` of plugins/spades/skills/leads/ with the LLM pass on main at 4c07f30 and on the branch, scanner output as Evaluate reported it; re-checked by reading plugins/spades/skills/leads/SKILL.md:3,150-157, where the mirror table is the same on main and neither version of the description names Linear; branch: refactor/skill-and-rules-context-budgets; revision: 68d79672b58331cd9e3789080412c045997318a4.

## History
- 2026-12-18 — GitHub mirror created: issue #144 (https://github.com/ChrisFmlyc/spades/issues/144), labels spades:lead + security (label security created in the repo before the wave); result verified by read-back of title, OPEN state, labels and body (Lead ID and context key evaluate:zthj:skillspector:leads-linear-mirror-undisclosed present, body identical to the one sent); find_issue before the create returned no issue and after it returns #144 alone; worker-leads completion check for Evaluate, mirror created by worker-github-lead, dispatch mode subagent-dispatch.
