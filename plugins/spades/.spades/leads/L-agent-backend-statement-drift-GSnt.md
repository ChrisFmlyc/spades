---
id: L-agent-backend-statement-drift-GSnt
title: Consumer operating rules hardcode a backend that disagrees with configuration
project: spades-framework
type: documentation
area: plugins/spades/AGENTS.md:39
effort: trivial
confidence: high
status: open
created: 2026-09-13
discovered_while: P-projectlead-assignment-hX8p
sightings: 2
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/146
linear_issue_id:
---

## What
The consumer operating rules at plugins/spades/AGENTS.md:39 state that the active backend is linear, while plugins/spades/.spades/config:6 selects local. Both statements exist in the delivery base revision.

## Why it matters
An agent reading the operating rules can choose the wrong backend for the framework's own project work, despite configuration being authoritative.

## Suggested action
Make the operating rules direct agents to read the active backend from .spades/config instead of hardcoding its value.

## Sightings
- 2026-09-13 — while P-projectlead-assignment-hX8p; context: P-projectlead-assignment-hX8p/delivery-1; evidence: plugins/spades/AGENTS.md:39 and plugins/spades/.spades/config:6; branch: feat/projectlead-assignment; revision: bbeff04f678312a4c0dd1c56c5bf87a1a1e7651b.
- 2026-12-18 — while P-context-budget-lint-and-trims-zthj; context: evaluate:zthj:deliver:agents-backend-statement; evidence: plugins/spades/AGENTS.md:41 ("The active backend is **linear** (see `.spades/config`)") read against plugins/spades/.spades/config:6 (`backend: local`) during delivery and Evaluate (verdict PARTIAL); the line is the same on main at 4c07f30 and lies outside the Plan's boundaries; branch: refactor/skill-and-rules-context-budgets; revision: 68d79672b58331cd9e3789080412c045997318a4.

## History
- 2026-12-18 — GitHub mirror created: issue #146 (https://github.com/ChrisFmlyc/spades/issues/146), labels spades:lead + documentation (both already in the repo); result verified by read-back of title, OPEN state, labels and body (Lead ID and context key evaluate:zthj:deliver:agents-backend-statement present, body identical to the one sent); find_issue before the create returned no issue and after it returns #146 alone and keyword searches for a legacy issue ("active backend linear AGENTS.md", the Lead ID in bodies) found none; worker-leads completion check for Evaluate, mirror created by worker-github-lead, dispatch mode subagent-dispatch.
