# Flow — Plan Pass (finalise as shipped)

Reached from `SKILL.md` Step 4 for a Plan at `status: shipping`
whose human picked *Pass*. This flow verifies a merge it did not
perform, records the `Shipped` marker on `main`, and may roll the
parent Scope up. Everything else is SKILL.md's shared machinery
(**B1–B7**), referenced by name.

## Contents

- P1 — Pre-flight
- P2 — Verify the ship PR merged
- P3 — Close-out edits (Plan, Scope rollup, outcome, Leads)
- P4 — Commit, PR, merge, mirror, worktrees
- P5 — Confirm

## P1 — Pre-flight

Run **B1**, then read the Plan and parent Scope. Capture `plan_id`, `plan_slug`,
`scope_id`, `project_slug`, and the PR URL from the latest
`PR opened:` or `MR opened:` line.

## P2 — Verify the ship PR merged

Probe the PR with `review_state` and read its state, merge SHA, merged
by and merged at as `docs/FRAMEWORK.md § SCM Drivers` normalises them.

- **Probe failure** (as § SCM Drivers defines it) → abort cleanly:
  *"Couldn't query PR `<URL>`. Check `gh auth status` (GitHub) or
  `glab auth status --hostname <gitlab.host>` (GitLab), network, or rate limits, then re-run
  `/spades:close <plan_id>`. The Plan is untouched at `status:
  shipping`."* Say MR for a GitLab URL.
- **`MERGED`** → capture the merge SHA, merged by and merged at.
  Continue.
- **`OPEN`** → report it with any CI or review status shown and exit
  without changes; re-run after it merges.
- **`CLOSED`** unmerged → exit with the pointer: *"PR `<URL>` is
  closed without merge. Re-open it on <GitHub|GitLab> to retry, or re-run as
  `/spades:close <plan_id> --reject "reason"`."* The human picks the
  flow.

Identify every code Plan in this Scope participating in the same verified
PR. Use the Scope's recorded PR branch and each Plan's `PR opened:` or
`MR opened:` marker;
recover a missing post-push marker from the PR association and approved
records, without claiming unrelated Plans shipped. Then **B2** with the
Scope close-out description and preferred `chore/close-<scope-slug>` name.
One bookkeeping PR records the shared shipment.

## P3 — Close-out edits

### P3.1 — Plan

For each participating code Plan in the bookkeeping worktree, set
`.spades/plans/<plan_id>.md` to `status: shipped`, `updated:` today,
and append:

```markdown
- YYYY-MM-DD: Shipped (github). PR: <pr_url>. Merge: <merge-sha>. Merged by: <login>.
- YYYY-MM-DD: Shipped (gitlab). MR: <mr_url>. Merge: <merge-sha>. Merged by: <username>.
```

Write the line for the configured `scm:`.

### P3.2 — Scope rollup

List the Scope's Plans from the bookkeeping worktree: every
`.spades/plans/P-*.md` whose `scope:` is this Scope. Count the verified PR's
participating Plans as `shipped`, and classify each Plan on the list as
`shipped`, `rejected`, or in flight.

| Situation | Action |
|---|---|
| Every sibling `shipped`, acceptance criteria covered | Ask the outcome (P3.3), then Scope `status: done`, `updated:` today, append `- YYYY-MM-DD: All plans shipped. Scope done. Outcome: <O-slug \| none>.` |
| Every sibling `shipped`, criteria left uncovered | Ask first (below). |
| All terminal, mix of `shipped` and `rejected`, ≥1 `shipped` | Ask, listing the rejected siblings. |
| A sibling in flight | No rollup. |

Check the shipped Plans cover the Scope's acceptance criteria, including
work deferred during planning. Surface uncovered criteria in a
question:

- **Leave the Scope open** *(recommended)* — append `- YYYY-MM-DD:
  Rollup withheld — <n>/<m> acceptance criteria uncovered: <list>.`
- **Roll up anyway** — record the uncovered criteria in the rollup
  line so the claim traces to a decision.

An accepted mixed-terminal rollup asks the outcome (P3.3) and appends
to the Scope:

```markdown
- YYYY-MM-DD: All plans terminal. Shipped: <n>. Rejected: <m>
  (acknowledged: P-<id-1>, P-<id-2>). Scope done. Outcome: <O-slug | none>.
```

A declined mixed-terminal rollup leaves the Scope unchanged and
appends to the Plan:

```markdown
- YYYY-MM-DD: Scope rollup deferred (mixed-terminal; human declined).
```

### P3.3 — Outcome

A Scope names the Objective it delivered against exactly once, as it
closes. Resolve the project's `open` Objectives via
`list_objectives(status: open)` and ask:

- One open Objective → **O-<slug> — <title>** *(Recommended)* /
  **No outcome — not part of a strategy**.
- Several → up to three Objectives, most recently updated first,
  plus **No outcome**; a typed slug selects any other.
- None → skip the question; the outcome is `none`.

An Objective chosen writes `strategy_link: O-<slug>` into the Scope
frontmatter alongside `status: done`. **No outcome** leaves
`strategy_link:` absent; the audit line records `Outcome: none.` A
Scope outside a strategy is a valid Scope.

### P3.4 — Leads

When this run has set the Scope to `done`, follow `docs/FRAMEWORK.md § Leads
handoff → When a Lead's work ships` in the bookkeeping worktree.

## P4 — Commit, PR, merge, mirror, worktrees

**B3** with:

```
chore(spades): close <plan_id>

Records the Shipped marker for <plan_id> on main. Original <PR|MR>:
<URL>. Squash-merge: <merge-sha> by @<login>.

Scope <scope_id> rolled up to `done`.   # only when rolled up
Lead <L-id> closed as done.             # one line per Lead closed
```

Then **B4** (body lists the Plan, Scope, each Lead closed, ship PR, merge
SHA, merged-by, files touched), **B5**, and **B6** with:

- Each participating Plan sub-issue → Done.
- Parent Issue → Done when P3.2 rolls the Scope up to `done`. With an
  outcome chosen at P3.3, add the label `outcome/O-<slug>` (the child
  of the exclusive `outcome` label group `/spades:objective` created)
  to the parent Issue and comment *"Closed against `O-<slug>`."*
- Comment on each participating sub-issue: *"Shipped. <PR|MR>: `<URL>` (squash-merge
  `<merge-sha>` by `@<login>`). Bookkeeping audit:
  `<bookkeeping-pr-url>`."*

Then **B7**.

## P5 — Confirm

```
✓ Ship PR merged:        <URL>  (merge <short-sha> by @<login>)   # "MR" on GitLab
✓ Bookkeeping PR merged: <bookkeeping-pr-url>
✓ Plans shipped:         <participating-plan-ids>
✓ Scope:                 <scope_id> (done — <n> shipped[, <m> rejected])   # when rolled up
✓ Outcome:               O-<slug> — <title>  (or: none)          # when rolled up
✓ Linear mirror:         sub-issue Done[, parent Issue Done[, labelled outcome/O-<slug>]]   # backend: linear; parent when rolled up
<the Lead lines of P3.4>                                         # when P3.4 found a Lead
<the worktree lines of B7>
✓ Status:                shipped

Next:
  /spades:learn                            — capture a learning
  /spades:status                           — see what's still open
```

Omit the `/spades:learn` suggestion when the Plan's audit trail
already carries a `Loop — learning captured:` or `Loop — learning
declined.` line; that question was answered before close ran.
