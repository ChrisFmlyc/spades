---
id: L-budget-lint-link-parser-reads-code-spans-tIen
title: The budget lint's link parser reads inline code spans as prose, and three of its branches have no planted fixture
project: spades-framework
type: testing
area: plugins/spades/scripts/lint/lint-context-budgets.sh:66-142 (link_destinations); plugins/spades/tests/fixtures/context-budgets/
effort: small
confidence: high
status: open
created: 2026-12-18
discovered_while: P-context-budget-lint-and-trims-zthj
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/149
linear_issue_id:
---

## What
`link_destinations` in plugins/spades/scripts/lint/lint-context-budgets.sh:66-142 skips fenced code blocks and HTML comments and treats an inline code span as prose. An unpaired `<!--` inside a code span opens a comment that hides every later link until a `-->`, and a link written only inside a code span counts as linking its reference file. Both reproduce on a two-line sample. The parser's `#fragment`, link-title and `<…>` destination branches (lines 105-109, 133-137) have no fixture under plugins/spades/tests/fixtures/context-budgets/, whose trees cover the fenced, commented, nested and unlinked cases.

## Why it matters
The first fault fails a correctly linked reference file with a misleading message; the second passes a reference file no real link reaches, which is the case check 3 exists to catch. The untested branches can regress without the self-test noticing. No skill in the tree triggers either fault today.

## Suggested action
Skip inline code spans in `link_destinations` before the comment and link scans, and plant fixtures for a code-span link, a code-span `<!--`, and the fragment, title and angle-bracket forms.

## Sightings
- 2026-12-18 — while P-context-budget-lint-and-trims-zthj; context: learn:zthj:review-diff:link-parser-nits; evidence: two nits of the fresh-context `review-diff` pass over 66a6d01..98723a1, left open when the Scope's pull request merged as cb88aa0; re-checked by reading plugins/spades/scripts/lint/lint-context-budgets.sh:66-142, by running that function on two planted samples (a code span holding `<!--` before a real link printed no destination; a link inside a code span printed its destination), and by listing the fixture trees and searching them for fragment, title and angle-bracket links (none); the same on main at cb88aa0; branch: refactor/skill-and-rules-context-budgets; revision: 98723a1801b31b9aaf22e2d1b87779f048fdd157.

## History
- 2026-12-18 — GitHub mirror created: issue #149 (https://github.com/ChrisFmlyc/spades/issues/149), labels spades:lead + testing (both already in the repo); result verified by read-back of title, OPEN state, labels and body (Lead ID and context key learn:zthj:review-diff:link-parser-nits present, body identical to the one sent); find_issue before the create returned no issue and after it returns #149 alone; worker-leads completion check for Learn, mirror created by worker-github-lead, dispatch mode subagent-dispatch.
