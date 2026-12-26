---
name: close
description: Closes a SPADES Plan, Scope, Project, Objective or Quick item. Finalises it as shipped, done, archived or complete, rejects a Plan, or abandons the rest, and records that on the default branch through a pull or merge request it commits, pushes and opens. Removes shipped work's local worktrees and branches through /repo:sync. Use when someone says "close this Plan", "close S-…", "complete this objective", "abandon this scope", "reject this plan", or that a Quick item's PR or MR closed unmerged.
version: 4.20.0
---

# /spades:close

Resolve the target and run its close-out flow. Plans, Scopes, Projects,
Objectives and shipped Quick items record their terminal state on `main`
through a bookkeeping PR; a dropped Quick item's marker is deleted
locally.

Four close actions:

1. **Pass** — finalise the lifecycle. Plan → `shipped` (a merged
   ship PR). Scope → `done` (every child Plan terminal). Project →
   `archived`. Objective → `complete` (the team lead's ungated
   judgement). Quick item → `shipped` (a one-commit bookkeeping PR, no
   rollup).
2. **Reject** — a non-terminal Plan → `rejected`, with a reason.
3. **Abandon** — a Scope, Project, or Objective → `abandoned`, with
   a reason.
4. **Drop** — a Quick item whose PR closed unmerged: delete the
   marker. Git history keeps the trace.

Read `docs/FRAMEWORK.md` § Target Resolution, § Terminal States,
§ Scope Worktrees, § Carry-Forward of SPADES-Owned Artefacts, and
§ Output Format before running.

**Flow bodies live in `reference/`.** This file owns the entry
menus, the routing, and the bookkeeping-PR machinery every flow
shares. Read the flow file Step 4 routes you to:

| Route | Read |
|---|---|
| Pass on a Plan | [`reference/flow-plan-pass.md`](reference/flow-plan-pass.md) |
| Any Quick-item close | [`reference/flow-quick.md`](reference/flow-quick.md) |
| Reject, Abandon, Scope roll-up, Project archive, Objective complete | [`reference/flow-status-change.md`](reference/flow-status-change.md) |

### Output format

The target is read from its `.md`. HTML mode opens the target's existing
`.html` via the OPEN_CMD prelude as the human's view; the terminal carries
progress, prompts, and the confirmation. CLI mode shows the target in the
CLI review pane at Step 1. After the close-out edit in HTML mode,
re-dispatch the producing skill's `worker-html-*` with `open_path: null`
so the already-presented page shows the terminal status.

## Conversational entry

**Step 0 — Resolve the target.**

- **Explicit ID** — by prefix: `P-<slug>-<suffix>` → Plan;
  `O-<slug>` → Objective; `S-<slug>` → Scope; `Q-<slug>-<suffix>` →
  Quick item; a bare slug matching `.spades/projects/<slug>.md` →
  Project. Test `O-` before `S-` and `P-`.
- **No ID** — ask which kind of target to close, with the options
  *Plan*, *Scope*, *Objective* and *Quick item*; the question names
  *Project* as a typed answer. Then run the matching picker: *Plan*
  (`approved`, `delivering`, `evaluating`, `shipping`) / *Scope* (any
  non-terminal) / *Objective* (`open`) / *Quick item* (`shipping`) /
  *Project* (`active`).
- **Ambiguous phrase** — offer the best one to three candidates.
- A Quick item skips Step 2: its action is unambiguous.
- **A close-out with steps left** — the target reads `shipped` or `done` in
  the latest copy of its record, on the freshly fetched default branch or in a
  bookkeeping worktree; its Scope or Quick marker there has
  `bookkeeping_branches:`; and a branch that record names still exists
  locally, taking names as step 2 of
  `docs/FRAMEWORK.md § Scope Worktrees → Removing shipped worktrees` does.
  Skip Steps 1 to 4, run **B1**, and continue the flow that the bookkeeping
  branch's name shows (`chore/close-…` a Plan pass, `chore/rollup-…` a Scope
  roll-up, `chore/ship-…` a Quick item) at its first step still to do. While
  the bookkeeping worktree holds the records uncommitted, that is the flow's
  edit step: resume the worktree with `/repo:newbranch --resume <branch>`,
  where the edits this flow makes to the records count as this run's own, and
  ask each question of that step whose answer the records do not hold.
  `find_review` on the bookkeeping branch gives its PR, and the records there
  hold what the confirmation prints.

**Step 1 — Show the target.** Read `review_format:` from `.spades/config`.
With `cli`, the default, call the `show` tool of the CLI review pane
(`docs/FRAMEWORK.md § CLI review pane`) on the target's `.md`. Its answer
opens Step 2: `Shown`, and the human reads the target beside the question;
`Not shown`, and the target's text goes in the message above the question.

**Step 2 — Ask what kind of close**, once Step 1's answer is in. Options
depend on the target's `status:`. The rows that abort are for a target whose
close-out has no steps left.

| Plan status | Menu |
|---|---|
| `draft` | *Leave in draft (no-op)* / *Reject* |
| `approved`, `delivering`, `evaluating` | *Reject* |
| `shipping` (has `PR opened:` or `MR opened:`, no `Shipped`) | *Pass — finalise as shipped* / *Reject* |
| `shipped`, `rejected` | abort: *"Plan `<id>` is already `<status>`."* |

| Scope status | Menu |
|---|---|
| `scoped`, `planning` | *Abandon* |
| `delivering`, `evaluating`, `shipping` | *Pass — roll up to done* / *Abandon* |
| `done`, `abandoned` | abort: already terminal |

| Project status | Menu |
|---|---|
| `active` | *Pass — archive* / *Abandon* |
| `archived`, `abandoned` | abort: already terminal |

| Objective status | Menu |
|---|---|
| `open` | *Pass — mark complete* / *Abandon* |
| `complete`, `abandoned` | abort: already terminal |

**Step 3 — Capture the reason (Reject and Abandon).** Free-form:
*"Brief reason (one line) — why are you rejecting / abandoning?"*
An empty answer re-prompts: the audit trail needs the why.

**Step 4 — Route.** *Leave in draft* exits with *"Plan `<id>` left at
`draft`. Run `/spades:approve` when ready."* Pass on a Plan →
`flow-plan-pass.md`. A Quick item → `flow-quick.md`. Everything else →
`flow-status-change.md`.

## Shortcuts

- `/spades:close P-foo --reject "reason"`
- `/spades:close S-foo --abandon "reason"`
- `/spades:close <project-slug> --abandon "reason"`
- `/spades:close O-foo --abandon "reason"`

A flag on the wrong target type, or a flag without a reason, aborts
with the correct form.

## Bookkeeping-PR machinery

Every flow uses these steps by name. The Quick close skips only B1's
Scope resolution; `flow-quick.md` selects which of B2–B7 apply.

### B1 — Preconditions

1. **Setup and active project** from `.spades/config`.
2. **A two-phase SCM.** With `scm: github` or `scm: gitlab`, Close
   finalises through a PR, using the operations in `docs/FRAMEWORK.md
   § SCM Drivers`; their CLI must pass `probe_auth`. With
   `scm: local-git` the work reached its terminal status inside
   `/spades:ship` or `/spades:quick` and there is nothing to close —
   abort and say so.
3. **`repo` plugin installed**:

   ```bash
   [ -d "$HOME/.claude/plugins/cache/ai-skills/repo" ] && echo found || echo missing
   ```

   `missing` → abort: *"`/spades:close` requires the `repo` plugin
   from the `ai-skills` marketplace. Re-run `/spades:setup` — it
   walks through installing it."*
4. **Working context.** Resolve the source Scope/worktree and approved
   pending records per § Scope Worktrees and § Carry-Forward. Keep the
   source unchanged while preparing the bookkeeping handoff.
5. **Verify ancestors active** per `docs/FRAMEWORK.md § Target
   Resolution → Parent-status precondition`, when a Plan or Scope Pass
   starts. A close-out that Step 0 continues has passed this already.
6. **HTML mode: open the target's page** per § Output format.

### B2 — Bookkeeping worktree

The flow supplies its close-out description and preferred `chore/` name.
Invoke `/repo:newbranch` with those and the configured remote; it owns
validation, default-branch preparation and worktree creation. All remaining
steps operate in the returned absolute directory. Re-read the records
there before applying edits. Transfer only approved pending source changes,
merging them with the fresh records and verifying the result. Preserve the
source worktree's files and index.

When the flow finalises shipped work (a Plan pass, a Scope roll-up or a
shipped Quick item), two of its edits go on the Scope or the Quick marker: this
branch added to `bookkeeping_branches:`, and the carry-over line
(`docs/FRAMEWORK.md § Carry-Forward → The carry-over line`) for the files just
transferred. B7 reads both.

On resume, locate the existing bookkeeping PR/branch for the same target
and call `/repo:newbranch --resume <branch>` to use the recorded worktree.

### B3 — Stage and commit

Follow `docs/FRAMEWORK.md § Carry-Forward → Commit contents`. Include only
this flow's edits and approved transferred records, verifying the complete
proposed commit. Commit through `/repo:branch` with the flow's
`chore(spades): <verb> <id>` subject and describe any approved extra records.

### B4 — Open the bookkeeping PR

Pass the draft title/body through `/repo:pr` and write its result to a
title file and a body file. Push to the configured remote (with
`scm: gitlab`, after checking it against `gitlab.host` and
`gitlab.project`), then open the PR with `open_review(<bookkeeping-branch>, <default-branch>, <title-file>,
<body-file>)`:

```bash
git push -u <configured-remote> <bookkeeping-branch>
```

A rejected push stops Close with the records committed on the
bookkeeping branch: show the remote's message and its cause per
`docs/FRAMEWORK.md § SCM Drivers → Pushing`.

Body: `## Summary`, `## Linked artefacts` (IDs, and the ship PR plus
merge SHA where relevant), `## Files touched`, and a plain statement
that the PR contains audit-trail changes and any approved transferred records.

```
○ Bookkeeping PR opened: <bookkeeping-pr-url>        # "MR" on GitLab
○ Merge it on <GitHub|GitLab> — squash recommended — then return here.
```

### B5 — Verify the bookkeeping PR merged

Probe the bookkeeping PR with `review_state` and read the state and
merge SHA as `docs/FRAMEWORK.md § SCM Drivers` normalises them.

- **`MERGED`** → capture the SHA; continue to B6.
- **`OPEN`** → a driver that opened this PR and can merge it merges it
  here. Otherwise say so and exit cleanly; once the human merges it,
  re-run `/spades:close <id>`, which verifies the merge and finishes B6
  and B7.
- **`CLOSED` unmerged** → surface it and stop; the edits are
  unlanded until the PR is re-opened or re-created.
- **Probe failure** (as § SCM Drivers defines it) → ask the human
  whether the PR merged.

### B6 — Linear mirror (`backend: linear`)

Moves the closed record's own issue once the bookkeeping commit is on
`main`; a Lead's issue closes with the Lead (`docs/FRAMEWORK.md § Leads
handoff → When a Lead's work ships`). Each flow states its own transition
and comment. With `backend: local` the file on `main` is the record.

### B7 — Remove the shipped worktrees

The last step of a Plan pass, a Scope roll-up and a shipped Quick item.
Follow `docs/FRAMEWORK.md § Scope Worktrees → Removing shipped worktrees`
for that Scope or Quick item, and put the result in the confirmation:

```
✓ Worktrees removed:     <branch> (was <short-sha>), <branch> (was <short-sha>)
✓ Files saved:           <path>, <path> → the main checkout
○ Worktree kept:         <branch> — <reason>      # one line per branch left or kept
○ Not a leftover:        <path> — <why>           # when uncommitted files kept it
○ Branch not recorded:   no `<field>:` on <id>, so its worktree may remain
○ Branch name not used:  '<name>' in `<field>:` of <id>, which /repo:branch does not allow
○ To remove it:          <what clears the reason>, then /spades:close <id>   # one line per reason
```

Print the lines that apply. While the work has not shipped, the one line is
`○ Worktrees kept: <scope-id> waits for <what step 1 there names>`. In a
`/spades:loop` run the loop does this step at its Stage 15, so Close skips the
step and its lines. Every other route ends at B6 and keeps its worktrees.
