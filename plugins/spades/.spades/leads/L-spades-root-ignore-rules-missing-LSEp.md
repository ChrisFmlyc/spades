---
id: L-spades-root-ignore-rules-missing-LSEp
title: No ignore rule covers the scratch, review-report and private-learning paths under this repository's SPADES root
project: spades-framework
type: security
area: .gitignore:29,34,41; plugins/spades/skills/setup/SKILL.md:380-395 (Step 13); plugins/spades/skills/evaluate/SKILL.md:240-242
effort: small
confidence: high
status: open
created: 2026-12-18
discovered_while: P-context-budget-lint-and-trims-zthj
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/145
linear_issue_id:
---

## What
`/spades:evaluate` Step 5 (plugins/spades/skills/evaluate/SKILL.md:240-242) writes the review diff under `.spades/.tmp/review-diff/`. The SPADES root here is `plugins/spades/`. The root `.gitignore` has no `.spades/.tmp/` rule, and its `.spades/learnings/private/`, `.spades/**/*.html` and `.spades/reviews/` rules (lines 29, 34, 41) are anchored to the repository root, so `git check-ignore` matches nothing under `plugins/spades/.spades/.tmp/`, `reviews/` or `learnings/private/`. For consumer repos, `/spades:setup` Step 13 (plugins/spades/skills/setup/SKILL.md:380-395) writes `.spades/.tmp/` alone, while plugins/spades/skills/learn/SKILL.md:48 and plugins/spades/skills/review/reference/report-format.md:185 call their paths gitignored.

## Why it matters
Files written there show as untracked, so a broad `git add` commits them; for a private learning that publishes detail the human classified as not public-safe. Unverified: whether Step 13's rule reaches a SPADES root that sits in a subdirectory.

## Suggested action
Add rules for `.tmp/`, `reviews/` and `learnings/private/` under `plugins/spades/.spades/` to this repository's `.gitignore`, and have Step 13 write all three, relative to the SPADES root.

## Sightings
- 2026-12-18 — while P-context-budget-lint-and-trims-zthj; context: evaluate:zthj:deliver:spades-tmp-not-ignored; evidence: the review diff written by Evaluate Step 5 showed as untracked in the delivery worktree; re-checked with `git check-ignore -v` on plugins/spades/.spades/.tmp/review-diff/x.diff, plugins/spades/.spades/reviews/x.md, plugins/spades/.spades/learnings/private/x.md and plugins/spades/.spades/plans/x.html (each prints nothing and exits 1), by reading .gitignore, and by searching plugins/spades/skills/setup/ for "ignore" (Step 13 alone); .gitignore is the same on main at 4c07f30; branch: refactor/skill-and-rules-context-budgets; revision: 68d79672b58331cd9e3789080412c045997318a4.

## History
- 2026-12-18 — GitHub mirror created: issue #145 (https://github.com/ChrisFmlyc/spades/issues/145), labels spades:lead + security (label security created in the repo before the wave); result verified by read-back of title, OPEN state, labels and body (Lead ID and context key evaluate:zthj:deliver:spades-tmp-not-ignored present, body identical to the one sent); find_issue before the create returned no issue and after it returns #145 alone; worker-leads completion check for Evaluate, mirror created by worker-github-lead, dispatch mode subagent-dispatch.
