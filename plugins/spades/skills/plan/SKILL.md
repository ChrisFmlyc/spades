---
name: plan
description: Generates a structured SPADES Plan from a Scope. A Plan is a unit of executable work with an ID like `P-<description-slug>-<4-char-suffix>[-<dep-suffix>…]`. Plans can depend on prior plans within the same scope. Use when a Scope exists and the human wants to move to planning, when someone says "plan this", "break this down", "generate a plan", or when a scope is in status `scoped`/`planning`.
version: 3.11.0
---

# /spades:plan

You are drafting a Plan for a Scope. A Plan is a first-class
artefact: written to `.spades/plans/`, mirrored to the backend, and
gated at `/spades:approve` before any Deliver-phase work starts. Plans
can depend on earlier Plans in the same Scope; the dependency chain
is encoded in the Plan ID and held authoritatively in `depends_on:`.

Read `docs/FRAMEWORK.md` § ID Format, § .spades/ Local Layout,
§ Target Resolution, § Asking the Human, § Execution Posture, § Working
Practice, § Project Verification, and § Output Format before running.

### Output format

- **Both modes** — `.spades/plans/P-<…>.md`, the canonical record.
- **HTML mode** — additionally `.spades/plans/P-<…>.html`, rendered
  from `${CLAUDE_PLUGIN_ROOT}/skills/plan/template.html` by
  `worker-html-plan` and auto-opened. The page is the review surface:
  Step 5 writes the working draft, the human reviews in the browser,
  and iteration is a targeted `.md` edit plus a re-render.
- **CLI mode** — Step 4 writes the draft to `.spades/.tmp/P-<…>.md`,
  shows it in the CLI review pane (`docs/FRAMEWORK.md § CLI review pane`)
  and iterates there before Step 5 writes the record.

## Pre-Flight

Use the parent Scope's documentation checkout before delivery, or its
established delivery worktree afterwards, per `docs/FRAMEWORK.md § Scope
Worktrees`. Drafting another Plan reuses that context. Deliver creates the
separate implementation branch; all Plans in the Scope share it.

1. **Confirm setup and active project.** Abort otherwise.
2. **Read `backend:` and `review_format:`** from `.spades/config`.
3. **Resolve the target Scope** per `docs/FRAMEWORK.md § Target
   Resolution` — artefact type Scope; status filter `scoped`,
   `planning`; zero candidates → suggest `/spades:scope <title>`.
4. **Verify ancestors active** per § Target Resolution →
   Parent-status precondition: an `abandoned` Scope, or an
   `abandoned` / `archived` Project, is a hard abort.
5. **Verify Scope readiness.** A Scope missing required sections is
   sent back to `/spades:scope <slug>` (Edit mode).

## Step 1 — Read context

1. **The Scope** — intent, acceptance criteria, constraints,
   dependencies, risks, and each source its Context lists, opened and
   read in full.
2. **`ARCHITECTURE.md`, `PATTERNS.md`, `ANTI-PATTERNS.md`** — the
   Plan conforms to these; a conflict is flagged in Risks &
   Assumptions for the human to rule on at Approve.
3. **Prior learnings.** Glob `.spades/learnings/*.md`, skipping
   `private/` and `status: archived`. A learning matches when its
   `scope_ref` equals this Scope's ID, or when enough of its `tags`
   (case-insensitive) appear in the Scope's title or the tech-stack
   section of `ARCHITECTURE.md`: one tag with fewer than 20 active
   learnings, two from 20 upward.
4. **Existing Plans under this Scope** via `list_plans(scope_id)` —
   the candidates for `depends_on:`.

## Step 2 — Show your understanding

Say how you read the Scope: its outcome, its limits and what decides it.
The summary heads the draft in Step 4, so the human corrects a misreading
together with the Plan.

## Step 3 — Identify the Plan

Derive a short title from the Scope's outcome and this Plan's share of
it (*"RAG Pipeline Lookup"*). Derive the slug as for Scopes (lowercase,
hyphens, ≤64 characters).

**Mint the suffix.** Generate a random 4-character base62 ID
(`[A-Za-z0-9]{4}`) and re-mint on collision with any `id_suffix`
under this Scope.

**Dependencies.** Derive them from what this Plan needs of the
existing Plans: none when it stands alone. When the existing Plans leave
that unclear, Step 4's confirmation asks it: **No dependencies** /
**Depends on `<P-foo-28sD>`** / **Depends on multiple** (free-form list
follows). `depends_on:` holds the prior Plans' `id_suffix` values, most
recent first.

**ID and filename.** The Plan ID is
`P-<plan-slug>-<own-suffix>[-<dep-suffix>…]` and the filename is
`<plan-id>.md`:

- `P-create-initial-mastra-bot-28sD.md` — standalone
- `P-rag-pipeline-lookup-3HyD-28sD.md` — depends on `28sD`
- `P-deploy-bot-9XaZ-3HyD-28sD.md` — depends on `3HyD` and `28sD`

The ID and filename head the draft.

## Step 4 — Draft the Plan

The Plan has these sections:

- **Technical Approach** — the route to the outcome and what fixes it.
- **Risks & Assumptions** — what might go wrong, what is assumed,
  any `ANTI-PATTERNS.md` conflict to flag, and each place where two
  sources disagree, with the one the Plan follows.
- **Prior Learnings Considered** — only when Step 1 matched
  something. Per learning: title verbatim, filename in parentheses,
  how the Plan honours it, and `Match reason:
  scope_ref=S-…` or `Match reason: tags matched [tag1, tag2]`.
- **Tasks (3–7)** — each with:
  - **Posture:** `specify-first` | `discover-first` | `iterate` |
    `spike` | `straight-through` per `docs/FRAMEWORK.md § Execution
    Posture`. `straight-through` carries its justification on the
    task line.
  - **Effort:** brief (<1h) | moderate (1–4h) | significant (4h+)
  - **Depends on:** task numbers within this Plan, or none
  - **Routing:** `ai` | `human` — present only when the Plan will
    be `delivery: hybrid`; single-routing Plans inherit the Plan
    level. Draft it as the planner's best guess; `/spades:approve`
    confirms per task.
  - **Description** — the outcome, and what must stay the same.
  - **Approach** — what the Scope, a project document or another task
    fixes about how the work is done, each with what fixes it. `Open`
    when nothing does; delivery then chooses, per `docs/FRAMEWORK.md
    § Working Practice → Choosing the approach`.
  - **Tests** — the check that decides the task: the test that has to
    pass, the figure to reach, or the picture to match.
- **Delivery Sequence** — execution order, noting what can run in
  parallel.
- **Testing & Verification** — what passes for code, what evidence
  demonstrates completion otherwise, and which tasks are hard cases
  that `docs/FRAMEWORK.md § Working Practice → How much to check` gives
  more checking.
- **`deliverable_type`** — `code` (lands via a PR; the default for
  software work), `artefact` (a document, dataset, config), or
  `action` (a one-off human act). This drives `/spades:ship`.

Each task's **Tests** and the Testing & Verification section name the
step of `PATTERNS.md § Verification` that covers them, as
`docs/FRAMEWORK.md § Project Verification → Readers` sets out.

The draft opens with the Scope summary, the ID and filename, the
dependencies and the proposed `deliverable_type`. One call confirms
it:

1. **The Plan** — *Use this Plan* *(Recommended)* / *Change something*.
   A change names a misread Scope, a wrong task or estimate, or a task
   that should be human-delivered, through *Other* or a short follow-up.
2. **`deliverable_type`** — the inferred value first and marked
   *(Recommended)*.
3. **Dependencies** — only when Step 3 left them open.

**CLI mode.** Show the draft in the CLI review pane, then ask the call. A
change edits the draft, shows it again and asks the Plan question again; a
changed dependency re-derives the ID and filename. Then write in Step 5.

**HTML mode.** State the shape in one line (task count, headline
approach) and go straight to Step 5. The call comes once the page is
open (Step 6).

## Step 5 — Write the Plan

### The canonical `.md` (both modes)

```yaml
---
id: P-<plan-slug>-<own-suffix>[-<dep-suffix>…]  # the filename stem
id_suffix: <own-suffix>
scope: S-<scope-slug>
title: "<title>"
depends_on: [<dep-suffix-1>, <dep-suffix-2>]    # [] when none
status: draft
delivery: undecided                              # set by /spades:approve
evaluation: undecided                            # set by /spades:evaluate
deliverable_type: code | artefact | action
created: YYYY-MM-DD
updated: YYYY-MM-DD
linear_issue_id: <id>                            # backend: linear, injected in Step 7
---
```

```markdown
# <title>

## Technical Approach

<the route to the outcome and what fixes it>

## Risks & Assumptions

- <risk 1>
- <assumption 1>

## Prior Learnings Considered

- *<learning title>* (`<filename>`) — <how the Plan honours it>
  Match reason: tags matched [<tag1>, <tag2>]

## Tasks

### Task 1: <title>
- **Posture:** specify-first
- **Effort:** moderate
- **Depends on:** none
- **Routing:** ai                 # hybrid Plans only
- **Description:** <the outcome, and what must stay the same>
- **Approach:** <what is fixed and by what, or "Open">
- **Tests:** <the check that decides this>

### Task 2: <title>
…

## Delivery Sequence

1. Task 1 (no deps, start immediately)
2. Task 2 (depends on Task 1)
3. Tasks 3 and 4 (parallel, both depend on Task 2)

## Testing & Verification

<overall strategy, the hard cases, and what "shipped" looks like>

## Audit Trail

<!-- Appended by /spades:approve, /spades:deliver, /spades:evaluate,
     /spades:ship, /spades:close. -->
```

Omit the Prior Learnings section when nothing matched.

### `worker-html-plan` (HTML mode)

Dispatched in Step 7's wave per `docs/FRAMEWORK.md § worker-html-*`:

- `open_path`: the absolute `output_path` for this skill’s initial review
  presentation; `null` for refreshes or background use, per
  `docs/FRAMEWORK.md § Review-page ownership`.
- `template_path`: `${CLAUDE_PLUGIN_ROOT}/skills/plan/template.html`
- `output_path`: `.spades/plans/<plan-id>.html`
- `frontmatter`: `{ id, title, status, scope, deliverable_type,
  delivery, depends_on, created, updated }`, also embedded verbatim
  in `<script id="spades-frontmatter">`
- `routing_ai`, `routing_hybrid`, `routing_human` *(scalars)*: task
  counts by `routing`
- `panel_blockers`, `panel_findings` *(scalars)*: from the Plan's
  `panel_blocking` / `panel_major` / `panel_minor` frontmatter keys
  when a `/spades:review` has stamped them (`panel_findings` is
  `"<major> / <minor>"`); the literal string `not run` when absent
- `blocks`:
  - `tasks` — one card per task. Fields: `num, title_html, posture,
    posture_short, effort, routing, depends_on, description_html,
    approach_html, tests_html`.
  - `objective-banner` — 0 or 1 item `{ id, title }` per
    `docs/FRAMEWORK.md § Objective banner`, inherited from the parent
    Scope's `strategy_link`; else `[]`.
  - `risks-items` — one per Risks & Assumptions bullet. Field: `html`.
  - `delivery-sequence` — one per sequence step. Field: `html`.
  - `audit-events` — one per audit entry. Fields: `date, desc`.
- `prose_sections`: `{ technical_approach_html,
  testing_verification_html }`

Required markers: `tasks`, `risks-items`, `delivery-sequence`,
`audit-events`.

## Step 6 — Confirm the Plan (HTML mode)

With the page open, ask Step 4's confirmation call. A change is a
targeted edit to the `.md`, a re-dispatch of `worker-html-plan`, then
the Plan question again:

- **Same filename** — re-dispatch with `open_path: null` to refresh the
  already-presented page.
- **Changed dependency** — re-derive the ID and filename (Step 3). Set
  the `.md`'s `id:` to the new ID, rename the `.md` and `.html` to it,
  and change the `Plan drafted` entry Step 7 appended to the Scope to
  name the new ID, re-rendering the Scope's `.html` with
  `worker-html-scope` and `open_path: null`. Re-dispatch with
  `open_path` set to the renamed `.html` to present the Plan at its new
  path. Tell the human the review page has moved to that file: it
  opened in the browser when the worker returns `opened: true`;
  otherwise give its `file://` link.

## Step 7 — Write and mirror (fan-out)

One wave per `docs/FRAMEWORK.md § Sub-agent Dispatch (Fan-Out)`,
every sub-agent in a single assistant message, `subagent_type:
general-purpose`:

| Sub-agent | Resource owned | Returns |
|---|---|---|
| `worker-file-plan` | `.spades/plans/P-<…>.md`, written without `linear_issue_id:` | `{ status: ok }` |
| `worker-html-plan` *(HTML mode)* | `.spades/plans/P-<…>.html` per Step 5 | `{ status: ok, path, opened }` |
| `worker-file-scope-audit` | `.spades/scopes/S-<scope-slug>.md` — `status: planning` when it was `scoped`, `updated: <today>`, and `- YYYY-MM-DD: Plan drafted — <plan-id>.` appended. In HTML mode the Scope's `.html` is re-rendered afterwards by `worker-html-scope` with `open_path: null`. | `{ status: ok }` |
| `worker-linear-plan` *(`backend: linear`)* | Linear — a sub-issue under the Scope's parent Issue with the Plan's title and body, labels `ai-planned` and `deliverable_type:<value>`. Carries the resolved worktree context per § Freshness. | `{ status: ok, linear_issue_id }` |

After the wave:

- **All ok** → with `backend: linear`, inject `linear_issue_id` into
  the Plan `.md` (and the `.html` frontmatter block). Record the
  dispatch mode.
- **`worker-file-plan` failed** → abort; a Linear sub-issue may be
  orphaned, so say so.
- **`worker-file-scope-audit` failed** → abort; the Plan exists but
  the Scope's audit trail lacks its entry — surface for a manual
  patch or re-run.
- **`worker-html-plan` failed** → keep the `.md`, surface, continue.
- **`worker-linear-plan` failed** → keep both files, surface, offer
  a retry.

## Step 8 — Confirm and hand off

```
✓ Plan drafted: P-rag-pipeline-lookup-3HyD-28sD
✓ Scope:        S-add-ai-helper-bot
✓ Depends on:   [28sD]
✓ Tasks:        4
✓ Deliverable:  code
✓ Status:       draft

Next:
  /spades:approve P-rag-pipeline-lookup-3HyD-28sD  — review and approve
```

The Plan stays `draft` until `/spades:approve` runs; Deliver-phase work
starts after approval.

## Revision (Edit mode)

1. Read the Plan by ID.
2. Show the current content and the parts the human wants changed.
3. Iterate in the CLI review pane (CLI) or via targeted edits and
   re-render (HTML). The parts the human did not name stay as
   `docs/FRAMEWORK.md § Asking the Human → Decisions and composition`
   sets out.
4. Write back, preserving `id`, `id_suffix`, `scope`, `created`,
   `depends_on`, `linear_issue_id`; set `updated`.
5. When the Plan was `approved`, ask whether the revision goes back
   through `/spades:approve` (recommended) or stays approved.
