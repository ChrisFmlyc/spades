---
id: L-close-bookkeeping-merge-undisclosed-2QfU
title: Close's description omits that step B5 can merge the bookkeeping pull request
project: spades-framework
type: security
area: plugins/spades/skills/close/SKILL.md:3,195-198
effort: trivial
confidence: low
status: open
created: 2026-12-18
discovered_while: P-context-budget-lint-and-trims-zthj
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/142
linear_issue_id:
---

## What
plugins/spades/skills/close/SKILL.md:195-198 (step B5) says that when the bookkeeping PR is OPEN, "a driver that opened this PR and can merge it merges it here". The description at line 3 says the skill commits, pushes and opens that PR, and names no merge. `skillspector scan` with its LLM pass reports SDI-1 LOW on those lines, on main at 4c07f30 and on the branch.

## Why it matters
The description is what a harness and a human read before the skill loads, and it stops short of the furthest outward action a run can take: a merge into the default branch. `/spades:loop`'s description does state that it merges the bookkeeping PR, so the gap may matter only for another driver. Scanner findings are LLM-judged.

## Suggested action
Settle whether B5's merge belongs to close or to the driver that calls it, then name the merge in close's description or word B5 so the driver's own skill owns it.

## Sightings
- 2026-12-18 — while P-context-budget-lint-and-trims-zthj; context: evaluate:zthj:skillspector:close-self-merge-undisclosed; evidence: Evaluate row C8, `skillspector scan` of plugins/spades/skills/close/ with the LLM pass on main at 4c07f30 and on the branch, scanner output as Evaluate reported it; re-checked by reading plugins/spades/skills/close/SKILL.md:3,189-198, where B5 is the same on main and neither version of the description names a merge; branch: refactor/skill-and-rules-context-budgets; revision: 68d79672b58331cd9e3789080412c045997318a4.

## History
- 2026-12-18 — GitHub mirror created: issue #142 (https://github.com/ChrisFmlyc/spades/issues/142), labels spades:lead + security (label security created in the repo before the wave); result verified by read-back of title, OPEN state, labels and body (Lead ID and context key evaluate:zthj:skillspector:close-self-merge-undisclosed present, body identical to the one sent); find_issue before the create returned no issue and after it returns #142 alone; worker-leads completion check for Evaluate, mirror created by worker-github-lead, dispatch mode subagent-dispatch.
