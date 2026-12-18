---
id: L-no-lint-for-nested-reference-pointers-NCAV
title: No lint checks that a skill's reference file names no other reference file
project: spades-framework
type: testing
area: plugins/spades/scripts/lint/lint-context-budgets.sh:19-27,170-179 (check 3); plugins/spades/PATTERNS.md:48-51; plugins/spades/skills/close/reference/flow-status-change.md:60
effort: small
confidence: high
status: open
created: 2026-12-18
discovered_while: P-context-budget-lint-and-trims-zthj
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/148
linear_issue_id:
---

## What
plugins/spades/PATTERNS.md:48-51 (§ Reference files, "One level deep") says every reference file links directly from SKILL.md "and never points at another one". Check 3 of plugins/spades/scripts/lint/lint-context-budgets.sh enforces the first half alone: each file under `skills/*/reference/` is the destination of a link in its SKILL.md. Nothing reads the reference files themselves. During P-context-budget-lint-and-trims-zthj the second half was broken repeatedly and caught only by review: in files the Plan created under `skills/loop/reference/`, in `skills/setup/reference/config-file.md` (found by a review bot), and in `skills/loop/reference/bot-review.md`, which predated the Plan. One instance remains: plugins/spades/skills/close/reference/flow-status-change.md:60 links to its sibling `flow-plan-pass.md`.

## Why it matters
A nested pointer leads an agent to preview with partial reads and act on incomplete instructions. A move of text out of SKILL.md turns each of its pointers into one, and only a review notices.

## Suggested action
Add a check to the budget lint that fails when a file under `skills/*/reference/` links to or names a file under a `reference/` directory, with a planted fixture, and settle the `close` instance.

## Sightings
- 2026-12-18 — while P-context-budget-lint-and-trims-zthj; context: learn:zthj:no-lint-for-reference-to-reference-pointers; evidence: plugins/spades/.spades/learnings/2026-12-18-byte-comparison-misses-conditions-and-pointers.md (closing paragraph), the Plan's audit trail (PARTIAL verdict at 68d7967, rework 1/2) and the Learn handoff's account of the instances fixed inside the Plan; re-checked by reading plugins/spades/scripts/lint/lint-context-budgets.sh:19-27,170-179 and plugins/spades/PATTERNS.md:48-51, and by searching each `skills/*/reference/*.md` for its siblings' file names, which returns flow-status-change.md:60 alone; the same on main at cb88aa0; branch: refactor/skill-and-rules-context-budgets; revision: 98723a1801b31b9aaf22e2d1b87779f048fdd157.

## History
- 2026-12-18 — GitHub mirror created: issue #148 (https://github.com/ChrisFmlyc/spades/issues/148), labels spades:lead + testing (both already in the repo); result verified by read-back of title, OPEN state, labels and body (Lead ID and context key learn:zthj:no-lint-for-reference-to-reference-pointers present, body identical to the one sent); find_issue before the create returned no issue and after it returns #148 alone; worker-leads completion check for Learn, mirror created by worker-github-lead, dispatch mode subagent-dispatch.
