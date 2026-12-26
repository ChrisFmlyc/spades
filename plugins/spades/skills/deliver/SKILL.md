---
name: deliver
description: Delivers an approved SPADES Plan in its Scope’s separate delivery branch and worktree. Routes to AI-autonomous run, human handoff, or hybrid based on the `delivery:` field set at Approve time. Use after `/spades:approve` has run, when someone says "deliver this", "execute this plan", "start delivery", or when a Plan is in status `approved`.
version: 4.5.0
---

# /spades:deliver

You are executing an approved Plan. The routing decision was made at
Approve and lives in the Plan's `delivery:` field:

- **`ai`** — you run the work autonomously, committing as you go.
- **`human`** — you record the assignment and stand down.
- **`hybrid`** — tasks are split by their per-task `Routing:` bullet.

Read `docs/FRAMEWORK.md` § Target Resolution, § Execution Posture,
§ Working Practice, § Carry-Forward of SPADES-Owned Artefacts, and
§ Output Format before running.

### Output format

The Plan and Scope are read from their `.md` files. HTML mode opens the
Plan's `.html` via the OPEN_CMD prelude after Step 1 establishes the
delivery context, and that page is the human's view of what is being
executed; the terminal carries routing acknowledgements, status lines,
errors, and the hand-off pointer. CLI mode shows the Plan in the CLI
review pane (`docs/FRAMEWORK.md § CLI review pane`) at Step 2; when it is
not shown, the chat gets a one-line summary (id, title,
`deliverable_type`, `delivery:`), because the Plan was reviewed at Approve.
After each audit-trail write in HTML mode, re-dispatch
`worker-html-plan` with `open_path: null` so the already-presented page
stays current.

## Pre-Flight

1. **Confirm setup and active project.** Abort otherwise.
2. **Read `backend:`, `scm:`, and `review_format:`** from
   `.spades/config`.
3. **Resolve the target Plan** per `docs/FRAMEWORK.md § Target
   Resolution` — artefact type Plan; status filter `approved`,
   `delivering` (so resume works); zero candidates → suggest
   `/spades:approve P-…`.
4. **Read the Plan and its parent Scope.**
5. **Verify ancestors active** per § Target Resolution →
   Parent-status precondition; hard abort on an `abandoned` Scope or
   an `abandoned` / `archived` Project.
6. **Verify status.** `approved` → fresh run, Step 1 then Step 2.
   `delivering` → resume the worktree in Step 1, then continue at Step 4.
   `draft` → point at `/spades:approve` and stop.
7. **Verify dependencies.** Read every Plan in `depends_on:`.
   - A `rejected` dependency is a hard abort with a pointer to
     `/spades:plan` for that ancestor — rejections do not cascade,
     so the human replans it (or rejects the dependants) first. See
     `docs/FRAMEWORK.md § Plan rejection — no cascade`.
   - A dependency that is not ready per § Scope Worktrees → ask:
     **Wait** (abort, finish the dependency first) / **Proceed
     anyway** (record the override in the audit trail).
8. **Keep the source context** for transfer or resume in Step 1.

## Step 1 — Establish or resume the delivery worktree

Follow `docs/FRAMEWORK.md § Scope Worktrees → Starting delivery` and
§ Entering or resuming work. On the first delivery, invoke `/repo:newbranch`
with the Scope's intended `branch:` and description to create a separate
branch and worktree from the clean, current default branch. Transfer and
verify the selected Scope's authorised records, then record the returned
branch, base commit, establishment audit entry and carry-over line
(`docs/FRAMEWORK.md § Carry-Forward → The carry-over line`) on the Scope. When the
Scope's audit trail carries `Lead promotion pending: L-<id> → S-<slug>`,
apply that Lead's local promotion in the new worktree, as
`skills/leads/SKILL.md § Promotion without a target` describes: set
`status: promoted` and `promoted_to: S-<slug>`, and append a
`## History` line naming the Scope and `/spades:deliver`, so the change
ships with the Scope's PR. The shared documentation branch keeps its other
Scopes and Plans.

When delivery is already established, use `/repo:newbranch --resume
<branch>`. Every Plan in the Scope shares that delivery context, including
artefact/action records. Re-read the Plan, Scope and dependency records in
the returned worktree and recheck the pre-flight gates before marking
anything delivering.

In both cases, pass the returned worktree's path to every command and
worker, record the branch in Step 2's audit line and, in HTML mode, open
the Plan's page there.

Existing commits belong to this branch's PR. Resolve pre-existing
uncommitted changes per § Carry-Forward before incorporation; reuse
current-run authorisation and decisions already recorded.

## Step 2 — Mark delivering and show the Plan

Set the Plan to `status: delivering`, `updated: <today>`, and
append one line:

```markdown
- YYYY-MM-DD: Deliver phase started — routing: <ai|human|hybrid>, branch: <prefix>/<slug>[ — "<description>"].
```

The description is one line (≤140 characters): the human's own when the
request carries one; otherwise, for `human` and `hybrid` routing, one
written from the Plan's human tasks for the person picking them up. An
`ai` Plan without one leaves the clause out; its commit messages carry
the detail.

Move the parent Scope's local `status:` from `planning` to `delivering`
(the local rollup per `docs/FRAMEWORK.md § Scope status rollup`). With
`backend: linear`, move the sub-issue to its `delivering` workflow state.
The parent Issue is not touched.

With `review_format: cli`, the default, call the `show` tool of the CLI
review pane on the Plan's `.md` next. The human follows the delivery there,
so the first task starts once the tool has answered.

## Step 3 — Route

### A — `delivery: ai`

1. Read the whole Plan: every task, posture, and intra-Plan
   dependency.
2. Read `ARCHITECTURE.md`, `PATTERNS.md`, `ANTI-PATTERNS.md`; the
   work conforms to them.
3. Execute tasks in Delivery Sequence order, honouring each task's
   posture per `docs/FRAMEWORK.md § Execution Posture`. Choose the
   approach where the Plan leaves it open, check the work and report
   progress as § Working Practice there sets out.
4. Commit as you go, one commit per task by default, with conventional
   messages. Include the task's changes and approved pending artefacts
   using `docs/FRAMEWORK.md § Carry-Forward → Commit contents`. Verify the
   whole proposed commit, including any pre-existing index entries, and
   preserve excluded staged and unstaged work.
5. When the Plan turns out to be wrong mid-task, stop and surface
   the discrepancy: revise via `/spades:plan` and `/spades:approve`,
   or push through with a documented deviation in the audit trail —
   the human decides.
6. Other work you notice stays as it is and goes to `/spades:leads`.
7. Pushing, opening PRs, and merging belong to `/spades:ship`.

On completion append:

```markdown
- YYYY-MM-DD: Deliver phase complete — routing: ai. Tasks completed: <n>. Commits: <SHAs>.
```

Continue to Step 5.

### B — `delivery: human`

1. Ask who takes the work: **The current
   human** / **Someone else** (free-form name and email).
2. With `backend: linear`, assign the sub-issue.
3. Append `- YYYY-MM-DD: Deliver phase complete — routing: human.
   Assigned to: <name>.`
4. Print and stop:

   ```
   ✓ Plan handed off: P-rag-pipeline-lookup-3HyD
   ✓ Assigned to:     <name>
   ✓ Status:          delivering (human)

   When the work is done, run /spades:evaluate P-… (or re-run
   /spades:deliver to confirm completion first).
   ```

### C — `delivery: hybrid`

Every task carries a `- **Routing:** ai | human` bullet (written by
`/spades:approve`); a hybrid Plan missing one goes back to
`/spades:approve`.

1. Walk `Routing: ai` tasks as in A, in Delivery Sequence order.
2. Record `Routing: human` tasks as in B.
3. When an AI task depends on a human task, stop at the boundary
   and stand down; the human re-runs `/spades:deliver` after their
   portion, and Step 4 resumes the remaining AI tasks.

## Step 4 — Resume

On a Plan already `delivering`:

1. Show the Plan as Step 2 does.
2. Read the audit trail to see what is done, recognising the markers in
   `docs/FRAMEWORK.md § Delivery audit markers`.
3. Identify the remaining tasks or human assignments.
4. AI tasks continue from where the trail left off.
5. Human tasks: ask whether they are complete (continue) or still in
   progress (stand down again).
6. After a PARTIAL verdict, the `QR` and `QS` evidence lines of the
   latest verification plan list each confirmed Important finding.
   Read each line as `docs/FRAMEWORK.md § Diff Review Findings →
   Reviewer text` sets out. Answer every finding with a disposition
   per that section's § Dispositions, and append them in one line:

   ```markdown
   - YYYY-MM-DD: Diff review findings answered — QR F1 fixed: <sha>; QR F2 contested: <path:line>; QS F1 escalated: "<question>"; QR F3 pre-existing: L-<id>.
   ```

A rework changes what the failing rows and the confirmed findings name.
The rest of the delivered work and the Plan's checks stay as they were,
so the next evaluation compares with the last.

The audit trail is the source of truth; a resumed Plan picks up, it
does not restart.

## Step 5 — Move to Evaluate

When every task is complete (AI portion done, human portion
confirmed):

1. Plan `status: evaluating`.
2. Parent Scope `status: evaluating` when it is at `delivering`
   (`docs/FRAMEWORK.md § Scope status rollup`).
3. For hybrid Plans append `- YYYY-MM-DD: Deliver phase complete —
   routing: hybrid.` first. Then, for AI and hybrid Plans, append
   `- YYYY-MM-DD: Plan ready for evaluation — routing: <ai|hybrid>.`

```
✓ Plan delivered: P-rag-pipeline-lookup-3HyD
✓ Routing:        ai
✓ Tasks done:     4
✓ Status:         evaluating

Next:
  /spades:evaluate P-rag-pipeline-lookup-3HyD   — verify against criteria
```

## Edge cases

- **No tasks declared** → back to `/spades:plan`; a Plan carries 3–7
  tasks before Deliver.
- **A task fails** (tests, unavailable dependency) → stop, surface
  it, leave the partial state recorded in the audit trail.
- **Approval revoked mid-delivery** → Plan `status: rejected`, a
  rejection note in the audit trail, surface the partial state, and
  ask the human how to clean up.
