---
id: L-fast-track-text-omits-local-git-rDbw
title: The framework says every Quick item has two phases and is shipped only once merged, which is wrong with local-git
project: spades-framework
type: documentation
area: plugins/spades/docs/FRAMEWORK.md:1355-1371 (§ Fast-Track Path), :305-306 (§ Quick-item ID)
effort: trivial
confidence: high
status: open
created: 2026-12-26
discovered_while: P-ask-before-closing-a-promoted-lead-vfwj
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/173
linear_issue_id:
---

## What
`docs/FRAMEWORK.md` describes one lifecycle for a Quick item, in two places:

- § Fast-Track Path (:1355-1367) calls the quick path "two-phase": Quick opens a PR at `shipping`, and `/spades:close` marks the item `shipped` after the merge. It adds that `shipped` "always means" merged on main.
- § Quick-item ID (:305-306) gives the same two-phase lifecycle.

Neither mentions `scm: local-git`, where there is no PR. There Quick records the commit, marks the item `shipped` in the same run, and no close follows (skills/quick/SKILL.md:191-200). Quick's own section on the marker file gives both meanings of `shipped` (:298-299), and Close refuses to run with local-git (skills/close/SKILL.md:142-147).

## Why it matters
Quick tells the agent to read § Fast-Track Path before it starts, so with local-git the agent gets two different answers. It could leave the item at `shipping` and wait for a close that never runs. No run has done this: the local-git practice run of 6.21.0 finished correctly.

## Suggested action
Say in § Fast-Track Path that the two phases are for GitHub and GitLab, and that with local-git Quick records the commit and marks the item `shipped` in one run. Correct the meaning of `shipped` there, and the line in § Quick-item ID, to match.

## Sightings
- 2026-12-26 — while P-ask-before-closing-a-promoted-lead-vfwj; context: P-ask-before-closing-a-promoted-lead-vfwj/evaluate-1; evidence: plugins/spades/docs/FRAMEWORK.md:305-306,1355-1371 read against plugins/spades/skills/quick/SKILL.md:191-200,257,298-299 and plugins/spades/skills/close/SKILL.md:142-147; `git blame` dates the two-phase text to c2b8947 (2026-06-06), so it predates this Plan; branch: feat/ask-to-close-the-lead-when-its-work-ships; revision: e6e14becf0cd1052772369d8daf052ec654b295f.

## History
- 2026-12-26 — GitHub mirror created: issue #173 (https://github.com/ChrisFmlyc/spades/issues/173), labels spades:lead + documentation (both already in the repo); verified by read-back of title, OPEN state, labels and body (body identical to the one sent, Lead ID and context key present); searches before the create, by Lead ID and by subject, found no earlier issue; worker-leads in the Evaluate completion of P-ask-before-closing-a-promoted-lead-vfwj, mirror operations run in-worker, dispatch mode degraded.
