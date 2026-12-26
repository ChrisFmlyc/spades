---
id: L-loop-cannot-resume-shipping-without-pr-ydOx
title: Loop and Ship have no resume path for a Plan left at shipping when its PR failed to open
project: spades-framework
type: bug
area: plugins/spades/skills/loop/SKILL.md:169-184 (Loop state table); plugins/spades/skills/ship/SKILL.md:42-44,67,83; plugins/spades/skills/ship/scm-github.md:79-81
effort: small
confidence: high
status: closed
created: 2026-11-19
discovered_while: research-2026-11-19-cr-article
sightings: 1
promoted_to: S-ask-to-close-the-lead-when-its-work-ships
closed_reason: done
github_issue: https://github.com/ChrisFmlyc/spades/issues/170
linear_issue_id:
---

## What
Ship sets `status: shipping` (skills/ship/SKILL.md:83) before its GitHub driver pushes and opens the PR, and a failed open leaves the Plan at `shipping` with no `PR opened:` line (skills/ship/scm-github.md:79-81). The loop's state table (skills/loop/SKILL.md:169-184) has no row for that state: every `shipping` row needs `PR opened:`, a clean review or a merged PR. Re-running `/spades:ship` does not recover it, because prerequisite 6 (skills/ship/SKILL.md:42-44) aborts on any status other than `evaluating`, so Step 1's "no `PR opened:` line → fresh run" (:67) cannot be reached from `shipping`.

## Why it matters
A transient push or `gh` failure at Stage 6 strands the Plan. Resume derives no stage and falls back to asking the human (skills/loop/SKILL.md:536), and Ship's own gate refuses the re-run. This follows from the text; it has not been observed in a run.

## Suggested action
Add a loop state row for `shipping` with no `PR opened:` line that resumes Stage 6, and let Ship's prerequisite 6 accept that state as a resumed shipment that re-runs the driver from the push.

## Sightings
- 2026-11-19 — while research-2026-11-19-cr-article (/spades:research on Claude Code's code-review practice); context: research-2026-11-19-cr-article:G2; evidence: plugins/spades/skills/loop/SKILL.md:169-184,536; plugins/spades/skills/ship/SKILL.md:42-44,67,83; plugins/spades/skills/ship/scm-github.md:79-81; branch: main; revision: a21fef5439b0e10e63634620a72160d4f6e6c02a.

## History
- 2026-11-19 — GitHub mirror create pending at its first step (authentication for the search-before-create in ChrisFmlyc/spades): `gh auth token --user ChrisFmlyc` timed out after 30 s on both attempts (exit 124) while api.github.com answered HTTP 200; no issue was searched or created; local capture is complete; complete with `/spades:leads --sync L-loop-cannot-resume-shipping-without-pr-ydOx`. worker-leads, Research completion handoff (research-2026-11-19-cr-article), executed in-worker.
- 2026-12-26 — Promoted to S-ask-to-close-the-lead-when-its-work-ships by `/spades:leads --promote` in the Evaluate completion of P-ask-before-closing-a-promoted-lead-vfwj. Written in the Scope's delivery worktree on branch feat/ask-to-close-the-lead-when-its-work-ships so it ships in that Scope's PR. Checked against *Suggested action* at e6e14be: the loop's state table has a row that sends `shipping` with no `PR opened:` or `MR opened:` line to Stage 6 (skills/loop/SKILL.md:197); Ship's Pre-Flight step 7 accepts `shipping` (skills/ship/SKILL.md:47-50), and Step 1 repeats the driver, push included, when no PR or shipment line exists (:74-79). The two Ship passages were already on `main` at 6332a41; the loop row came with this Scope in 2e796ba. Checked by reading, not by a run. The Lead closes when the Scope does.
- 2026-12-26 — GitHub mirror created: issue #170 (https://github.com/ChrisFmlyc/spades/issues/170), which completes the create left pending on 2026-11-19. Created with labels spades:lead + bug; the promotion comment was posted (https://github.com/ChrisFmlyc/spades/issues/170#issuecomment-8102605988) and `spades:lead` removed in the same operation; verified by read-back: title and body as sent, state OPEN, label `bug` alone, one comment identical to the text sent; find_issue before the create returned no issue; worker-leads, mirror operations run in-worker, dispatch mode degraded.
- 2026-12-26 — Closed as done: S-ask-to-close-the-lead-when-its-work-ships shipped in pull request #174 (https://github.com/ChrisFmlyc/spades/pull/174, squash-merge b3aebde7e16410593a490c83cd6fb95a2ad24b9d). Compared with *What* and *Suggested action* at that commit: the loop's state table sends `shipping` with no `PR opened:` or `MR opened:` line to Stage 6 (skills/loop/SKILL.md:197); Ship's Pre-Flight step 7 accepts `shipping` (skills/ship/SKILL.md:47-50), and Step 1 continues such a Plan at Step 3, which repeats the driver, push included (:74-79). The loop row came with #174; the two Ship passages were already on `main` at 6332a41. No part left out. Checked by reading, not by a run.
- 2026-12-26 — GitHub mirror closed: issue #170 closed as completed with a comment giving the reason and the shipment (https://github.com/ChrisFmlyc/spades/issues/170#issuecomment-8103589406); verified by read-back: state CLOSED, reason COMPLETED, label `bug` alone, two comments, the last identical to the text sent.
