# Flow — status changes (reject, roll-up, archive, complete, abandon)

Reached from `SKILL.md` Step 4 for every close that sets a terminal
status on one artefact, records why, and lands it via a bookkeeping
PR. Seven routes share one shape; the table supplies the values and
the pre-checks below supply the route-specific judgement.

## Contents

- The route table
- Route-specific pre-checks
- Linear mirror per route
- Step sequence and confirmation
- No cascade

## The route table

| Route | Target | `status:` → | Branch `chore/…` | Audit-trail line | Commit subject |
|---|---|---|---|---|---|
| **Plan reject** | `P-<slug>-<sfx>` | `rejected` | `reject-<plan-slug>` | `Plan rejected. Reason: <reason>.` | `reject <plan_id>` |
| **Scope roll-up** | `S-<slug>` | `done` (+ `strategy_link: O-<slug>` when an outcome is chosen) | `rollup-<scope-slug>` | `All plans terminal. Shipped: <n>. Rejected: <m>[ (acknowledged: …)]. Scope done. Outcome: <O-slug \| none>.` | `rollup <S-id>` |
| **Scope abandon** | `S-<slug>` | `abandoned` | `abandon-<scope-slug>` | `Scope abandoned. Reason: <reason>.` | `abandon <S-id>` |
| **Project archive** | `<project-slug>` | `archived` | `archive-project-<slug>` | `Archived. Project lifecycle complete.[ Active child Scopes at archive: <list>.]` | `archive <project-slug>` |
| **Project abandon** | `<project-slug>` | `abandoned` | `abandon-project-<slug>` | `Project abandoned. Reason: <reason>.` | `abandon <project-slug>` |
| **Objective complete** | `O-<slug>` | `complete` | `complete-<obj-slug>` | `Objective complete (team-lead judgement).` | `complete <O-id>` |
| **Objective abandon** | `O-<slug>` | `abandoned` | `abandon-<obj-slug>` | `Objective abandoned. Reason: <reason>.` | `abandon <O-id>` |

Slugs drop the `P-` / `S-` / `O-` prefix, lower-case, truncate to 50
characters, and validate per B2. Every route sets `updated:` to
today. Files edited: `.spades/plans/<id>.md`,
`.spades/scopes/<id>.md`, `.spades/projects/<slug>.md`,
`.spades/objectives/<id>.md`, and for a Scope roll-up each
`.spades/leads/<id>.md` that step 5 of the sequence changes.

## Route-specific pre-checks (after B1, before B2)

**All routes** — a target already terminal, with no close-out steps left
(`SKILL.md` Step 0), aborts: *"`<id>` is already `<status>`."*

**Plan reject** — applies to `draft`, `approved`, `delivering`,
`evaluating`, `shipping`. With a `PR opened:` or `MR opened:` line and no
`Shipped`, query the PR with `review_state` (`docs/FRAMEWORK.md § SCM
Drivers`) and inform: *"PR `<URL>` is currently `<state>`. Rejecting
marks the Plan rejected; close the PR on <GitHub|GitLab> if you
haven't."* The
rejection proceeds either way.

**Scope roll-up** — list the Scope's Plans and classify each, as
[`flow-plan-pass.md`](flow-plan-pass.md) § P3.2 does:

- **All `shipped`, criteria covered** → proceed.
- **All `shipped`, criteria left uncovered** → surface the uncovered
  ones and ask: leave open (recommended) or roll up with them
  recorded in the audit line.
- **Mix of `shipped` and `rejected`, ≥1 `shipped`** → ask whether to
  roll up, naming the rejected siblings. On a yes, the line names the
  acknowledged IDs. On a no, stop with the Scope unchanged.
- **All `rejected`** → abort: *"Scope `<id>` has no shipped Plans.
  Roll-up to `done` doesn't apply; use *Abandon* if you're walking
  away."*
- **Any in flight** → abort with the list.
- **Proceeding** → ask the outcome as
  [`flow-plan-pass.md`](flow-plan-pass.md) § P3.3 does.

**Project archive** — with child Scopes in flight, list them and ask:
*Proceed — archive; in-flight Scopes keep
their status* / *Abort — close them first*.

**Objectives (both routes)** — resolve
`.spades/objectives/O-<slug>.md` (abort if missing). With `backend: linear`,
probe the sister `O-` issue first; if it is already Done, this run
is a reconcile of the local record.

## Linear mirror (B6) per route

| Route | Mirror |
|---|---|
| Plan reject | Sub-issue → Cancelled; label `spades:rejected`; comment *"Rejected. Reason: `<reason>`. Bookkeeping PR: `<URL>`."* |
| Scope roll-up | Parent Issue → Done; with an outcome, label `outcome/O-<slug>` and comment *"Closed against `O-<slug>`. Bookkeeping PR: `<URL>`."* |
| Scope abandon | Parent Issue → Cancelled; label `spades:abandoned`; comment *"Abandoned. Reason: `<reason>`. Bookkeeping PR: `<URL>`. No cascade — child sub-issues unchanged."* |
| Project archive | Linear Project → Completed |
| Project abandon | Linear Project → Canceled; without a project-level cancelled state, label `spades:abandoned` and tell the human |
| Objective complete | Sister `O-` issue → Done (the act that marks the milestone complete); comment *"Objective complete (team-lead judgement). Bookkeeping PR: `<URL>`."* Project and Scopes untouched. |
| Objective abandon | Sister `O-` issue → Cancelled; label `spades:abandoned`; comment *"Objective abandoned. Reason: `<reason>`. Bookkeeping PR: `<URL>`."* |

## Step sequence

1. **B1**.
2. Route-specific pre-check.
3. **B2** — branch from the table.
4. Edit the target: `status:`, `updated:`, audit line.
5. For a Scope roll-up, follow `docs/FRAMEWORK.md § Leads handoff → When a
   Lead's work ships` in the bookkeeping worktree.
6. **B3** — subject from the table; the body states the reason
   where one applies, each Lead closed, and the no-cascade guarantee, citing
   `docs/FRAMEWORK.md § Terminal States` (or `§ Hierarchy →
   Objectives`).
7. **B4** → **B5**.
8. **B6** per the table.
9. **B7** for a Scope roll-up.
10. Confirm:

```
✓ <Verb>:                 <id>
✓ Reason:                 <reason>                    # reject / abandon
✓ Bookkeeping PR merged:  <bookkeeping-pr-url>
✓ Linear mirror:          <per the table>             # backend: linear
✓ <Children>:             unchanged (no cascade)
<the Lead lines of step 5>                            # Scope roll-up
<the worktree lines of B7>                            # Scope roll-up
✓ Status:                 <new status>

Next:
  <two route-appropriate suggestions>
```

Next steps: Plan reject → `/spades:plan S-<scope>` and
`/spades:list`; Scope roll-up → `/spades:learn` and `/spades:status`;
Scope or Project abandon → `/spades:list all` and
`/spades:status`; Objective complete → `/spades:objective` and
`/spades:status`.

## No cascade

Every route changes exactly one Plan, Scope, Project or Objective.
Rejecting a Plan leaves siblings and the Scope alone; abandoning a Scope
leaves its Plans at their status; archiving or abandoning a Project
leaves its Scopes; completing or abandoning an Objective changes nothing
else. The producing skills' parent-status refusal is the other half of
this design: children retain their status, while new work requires
active ancestors per `docs/FRAMEWORK.md § Target Resolution`.
