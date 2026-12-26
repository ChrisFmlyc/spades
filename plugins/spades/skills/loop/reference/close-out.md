# Close-out — from the merged ship PR to the completion check

`/spades:loop` Stages 9 to 14. They run in order once the ship PR is
merged; an artefact or action Plan, which has no PR, runs Stages 10 and
14 alone. Pause numbers are those of [`../SKILL.md § Pauses`](../SKILL.md#pauses).

## Contents

- Stage 9 — Deploy gate
- Stage 10 — Learning gate
- Stage 11 — Close
- Stages 12–13 — Review and merge the bookkeeping PR
- Stage 14 — Verify completion

---

## Stage 9 — Deploy gate

The merge triggered whatever this repo deploys. Read its state with
the § Deploy gate probes that the Stages 9–14 pointer in `SKILL.md`
names.

- **No deployments configured** → record `Loop — deploy: not
  configured.` and continue. The FINISHED block shows it as such.
- **`success`** → record `Loop — deploy: success (<url>).`
- **`failure` / `error`** → pause. A Plan whose deploy is broken has
  not shipped, and close would write `status: shipped`.
- **Still running** → poll at 60–90 seconds.

## Stage 10 — Learning gate

Before close-out, decide whether to capture a learning that would change
how a future Plan is written: an assumption that cost a
rework, a constraint no doc recorded, a library that behaved
unexpectedly, a failure whose real cause is worth naming. Routine
delivery is not a learning.

- **Something to carry** → invoke **`/spades:learn`**, answering per
  [`../SKILL.md § What you answer`](../SKILL.md#what-you-answer); wait
  for Learn's mandatory leads subagent handoff, then append `Loop —
  learning captured: <path>.` For a private learning write `private` in place
  of the path, because the line is published with the Plan.
- **Nothing to carry** → append `Loop — learning declined: <one
  line>.`

An artefact or action Plan has no bookkeeping PR to carry these. When Ship has
committed its finished Scope, commit the learning and the line on the same
branch, per `docs/FRAMEWORK.md § Carry-Forward → Commit contents`.

## Stage 11 — Close

Invoke **`/spades:close P-<plan-id>`**, pick *Pass*, and pass it the
authorised pending learning and audit changes. Tell it that this loop makes
the worktree removal call, so Close skips **B7** and its lines. It confirms the Scope PR
merged, creates its bookkeeping worktree through `/repo:newbranch`,
applies those changes to its fresh records, writes `shipped` and the
`Shipped` marker for all participating code Plans, rolls up terminal
siblings, and opens one bookkeeping PR. A mixed-terminal rollup
acknowledgement is a human decision — pause there.

**A Lead behind the Scope** is Pause 29. When Close reaches its question about
closing the Lead (`docs/FRAMEWORK.md § Leads handoff → When a Lead's work
ships`), pause before anything is committed: the shipped records are written in
the bookkeeping worktree and no bookkeeping PR is open. The block carries the
question with its opening word, each Lead's ID and title, what is missing from
it, the options and which one is recommended. Take the human's reply back to
`/spades:close P-<plan-id>`, which continues at that question. Ship asks the
same question at Stage 6 for a Scope that ends with an artefact or action
Plan, and `/spades:ship P-<plan-id>` continues from the reply. Without a
Lead to ask about there is no such pause.

Close then reaches **B5**, which probes the bookkeeping PR. It isn't
merged yet; that is Stages 12–13.

## Stages 12–13 — Review and merge the bookkeeping PR

The bookkeeping PR is a real PR and the bots review it like any other:

- **12** — Stage 7 against the bookkeeping PR number.
- **13** — Stage 8's steps 1, 3 and 4 against the bookkeeping PR.

At B5's `OPEN` branch, run Stages 12–13 inside close, then let B5 probe
again. A verified `MERGED` result advances to B6, placing the Linear
mirror after the audit trail lands on `main`. If close has already exited,
re-invoke `/spades:close P-<plan-id>` to resume at B5.

## Stage 14 — Verify completion

A Plan is complete when its shipped record, `status: shipped` with its
`Shipped` line, is in place. The state table reads completion from
that record each time it derives the stage:

- **Code Plan** — on the default branch, where Close's bookkeeping PR
  puts the record when it merges. From the SPADES root, run
  `git fetch <remote> <default-branch>`, then read the Plan with
  `git show <remote>/<default-branch>:./.spades/plans/<plan_id>.md`
  and check for `status: shipped` and its `Shipped (github)` or
  `Shipped (gitlab)` line. While the default branch lacks them, the
  bookkeeping PR has not merged: return to Stages 12–13, or to Stage 11 when
  Close has yet to open that PR.
- **Artefact or action Plan** — in the Scope's delivery worktree, where
  `/spades:ship` wrote `status: shipped` and its `Shipped (artefact)` or
  `Shipped (action)` line.

Verify every Plan that Ship or Close has just finished, including each
participating Plan of a shared ship PR, then continue to Stage 15, where
the finished gate still reads the worktrees.
