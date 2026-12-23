---
id: L-spades-root-ignore-rules-missing-LSEp
title: Setup writes no ignore rule for private learnings and review reports, and its scratch rule misses a SPADES root in a subdirectory
project: spades-framework
type: security
area: plugins/spades/skills/setup/SKILL.md:383-398 (Step 13); plugins/spades/skills/learn/SKILL.md:50; plugins/spades/skills/review/reference/report-format.md:224
effort: small
confidence: high
status: open
created: 2026-12-18
discovered_while: P-context-budget-lint-and-trims-zthj
sightings: 2
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/145
linear_issue_id:
---

## What
`/spades:setup` Step 13 (plugins/spades/skills/setup/SKILL.md:383-398) writes one ignore rule, `.spades/.tmp/`. That leaves two gaps in a repository that uses SPADES:

- No rule covers `.spades/learnings/private/` or `.spades/reviews/`, though plugins/spades/skills/learn/SKILL.md:50 and plugins/spades/skills/review/reference/report-format.md:224 call both gitignored.
- In the repository root's `.gitignore`, the rule matches only a `.spades/` folder at that root. Under a SPADES root in a subdirectory, scratch files such as review diffs (plugins/spades/skills/evaluate/reference/diff-review.md:17-19) are ignored only once the CLI review pane has written its own ignore file there (plugins/spades/docs/FRAMEWORK.md:2097-2099). HTML mode writes none.

## Why it matters
These files show as untracked, so a broad `git add` stages them and a commit can publish them. A private learning holds detail that the person classified as not public-safe. Review reports and diffs can hold private detail of the repository.

## Suggested action
Have Step 13 write `**/.spades/.tmp/`, `**/.spades/reviews/` and `**/.spades/learnings/private/`, which match at the repository root and in any subdirectory. It adds each rule that is missing, also where `.gitignore` already lists `.spades/.tmp/`.

## Sightings
- 2026-12-18 — while P-context-budget-lint-and-trims-zthj; context: evaluate:zthj:deliver:spades-tmp-not-ignored; evidence: the review diff written by Evaluate Step 5 showed as untracked in the delivery worktree; re-checked with `git check-ignore -v` on plugins/spades/.spades/.tmp/review-diff/x.diff, plugins/spades/.spades/reviews/x.md, plugins/spades/.spades/learnings/private/x.md and plugins/spades/.spades/plans/x.html (each prints nothing and exits 1), by reading .gitignore, and by searching plugins/spades/skills/setup/ for "ignore" (Step 13 alone); .gitignore is the same on main at 4c07f30; branch: refactor/skill-and-rules-context-budgets; revision: 68d79672b58331cd9e3789080412c045997318a4.
- 2026-12-23 — while P-ship-the-review-pane-68SN; context: P-ship-the-review-pane-68SN/learn-1; evidence: the first half of the suggested action is done and the second half remains. Done: 540bf0d, on main as 73716f9, gives this repository's .gitignore `**/` rules for `.spades/.tmp/`, `.spades/reviews/` and `.spades/learnings/private/` (lines 29, 41 and 60), and `git check-ignore -v` matches each path under plugins/spades/.spades/; step 1 of § CLI review pane (plugins/spades/docs/FRAMEWORK.md:2097-2099) has a skill write `*` to `.spades/.tmp/.gitignore` before it puts pane text there. Remaining, for consumer repositories: `/spades:setup` Step 13 (plugins/spades/skills/setup/SKILL.md:383-398) still writes `.spades/.tmp/` alone, while plugins/spades/skills/learn/SKILL.md:50 and plugins/spades/skills/review/reference/report-format.md:224 call private learnings and review reports gitignored; tested in a throwaway repository, that rule matches neither of those paths and does not reach a SPADES root in a subdirectory, which settles the point marked unverified above; there the review diffs and sources that Evaluate, Quick and Review save under `.spades/.tmp/` (evaluate/reference/diff-review.md:17-19, quick/SKILL.md:126-128, review/SKILL.md:78-80) are ignored only once a pane step has written the nested file; branch: feat/show-review-text-in-the-claude-code-pane; revision: 1727141b09a4fa2ad19171023dd76a3da882013c.

## History
- 2026-12-18 — GitHub mirror created: issue #145 (https://github.com/ChrisFmlyc/spades/issues/145), labels spades:lead + security (label security created in the repo before the wave); result verified by read-back of title, OPEN state, labels and body (Lead ID and context key evaluate:zthj:deliver:spades-tmp-not-ignored present, body identical to the one sent); find_issue before the create returned no issue and after it returns #145 alone; worker-leads completion check for Evaluate, mirror created by worker-github-lead, dispatch mode subagent-dispatch.
- 2026-12-23 — GitHub mirror updated: sighting 2 comment on issue #145 (https://github.com/ChrisFmlyc/spades/issues/145#issuecomment-8009165988), context key P-ship-the-review-pane-68SN/learn-1; the issue had no comment before it; result verified by read-back (one comment carrying the Lead ID and the context key, text identical to the one sent, state OPEN, labels spades:lead + security unchanged); worker-leads completion check for Learn, comment posted by worker-leads itself, with no separate mirror worker.
- 2026-12-23 — Text edited, no new observation: title, area, What, Why it matters and Suggested action state only the gap that is open, in repositories that use SPADES, because `--promote` hands these sections on verbatim and sighting 2 shows that they no longer matched the files (raised in CodeRabbit's review of https://github.com/ChrisFmlyc/spades/pull/164). Checked against .gitignore, setup/SKILL.md, learn/SKILL.md and review/reference/report-format.md at 1a9fb6cca1ce4f17683b993e2327b19482b50474; the suggested rules match all three paths at the root and in a subdirectory of a throwaway repository. GitHub mirror updated: issue #145 has the same title and sections; result verified by read-back (title and body identical to the ones sent, state OPEN, labels spades:lead + security and the sighting 2 comment unchanged); edited by worker-leads itself, with no separate mirror worker.
