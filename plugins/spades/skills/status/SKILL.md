---
name: status
description: Shows the current SPADES phase, progress, and dependency graph for active work. Use when someone asks where SPADES work stands — "where are we on this Scope", "what's the SPADES status", "show Plan progress". Renders the Plan dependency graph so the human can see which plans are unblocked vs waiting.
version: 3.7.1
---

# /spades:status

You are giving the human a status overview at the Scope level and
the Plan level, with the dependency graph visible and the next
useful action named.

Read `docs/FRAMEWORK.md` § Hierarchy, § Freshness, § Drift
detection, and § Output Format before running.

### Output format

A transient view. CLI mode writes the overview and graph to
`.spades/.tmp/status.md` and shows it in the CLI review pane
(`docs/FRAMEWORK.md § CLI review pane`). HTML mode
renders from `${CLAUDE_PLUGIN_ROOT}/skills/status/template.html` to
`.spades/.tmp/status.html` via `worker-html-status`, auto-opens it,
and prints a one-line brief with the path.

## Pre-Flight

1. **Read `.spades/config`** — `backend:`, `project:`,
   `review_format:`.
2. **Apply `--project <slug>`** when given; otherwise the active
   project. Report an `abandoned` Project's status and continue with the
   selected filter per § Target Resolution → Parent-status precondition.

## Step 1 — Fetch

### `backend: local`

Discover records across registered worktrees, including Scopes not yet
merged. Group by Scope ID. Before delivery, use the documentation copy;
a recorded delivery branch need not exist yet. Once delivery is established,
prefer its worktree over documentation snapshots per § Scope Worktrees. While
a close-out waits for its PR to merge, use the verified records in its
bookkeeping worktree. For finished work, use the default branch's records
per that section's **Finished** entry; its worktrees may be gone. Report
conflicting copies rather than silently selecting by timestamp. Read-only
reporting does not switch, pull or clean any checkout. Classify dependencies
using `docs/FRAMEWORK.md § Scope Worktrees`; a confirmed PASS on the same
branch unblocks delivery without counting as shipped.

1. Glob `.spades/scopes/*.md` for the project's active Scopes (not
   `done` or `abandoned`).
2. For each, glob the Plans with `scope:` set to it; read
   `id_suffix`, `depends_on`, `status`, `title`, `delivery`,
   `deliverable_type`.
3. **Quick items** — `.spades/quick/Q-*.md` for the project: `title`,
   `type`, `status`, `pr_url`, `delivery`, `created`.
4. **Objectives** — `.spades/objectives/O-*.md` with `status: open`
   for the project: `title`, `strategy_link`.

### `backend: linear`

1. Query the active Linear Project for active parent Issues and
   sub-issues, capturing each workflow state type alongside the
   team-specific name, and translate to the SPADES phase.
2. Read the local `.spades/plans/` and `.spades/scopes/` files for
   `depends_on:` (Linear has no dependency graph) and `status:`.
3. **Quick items and Objectives** from the local files, canonical in
   both backends.
4. **Drift probe** — compare each local `status:` (Scopes, Plans,
   and each Objective's sister `O-` issue) with Linear's state type
   per `docs/FRAMEWORK.md § Drift detection`; collect mismatches. A
   failed Linear query sets `drift_probe_status: skipped`.

## Step 2 — Summary header

```
# SPADES Status — Project: closed-door-security-website

| Scope | Phase | Plans |
|-------|-------|-------|
| S-add-ai-helper-bot | Delivering | 2/4 shipped, 1 ready |
| S-rework-landing-page | Planning | 2 draft |
| S-add-newsletter | Scoped | — |

Fast-track items (no plans):

| ID | Title | Type | Delivery | PR state | Age |
|----|-------|------|----------|----------|-----|
| Q-fix-broken-form-4nKr | Fix Broken Contact Form | bug | ai | merged (awaiting close) | 2 days |
| Q-tweak-footer-9XaZ | Tweak Footer Copy | tweak | human | closed (no merge) | ⚠ 18 days |

Objectives (independent strategic track):

| Objective | Title | Status | Strategy link |
|-----------|-------|--------|---------------|
| O-q3-trust-launch | Q3 Trust Launch | open | — |
```

Quick items and Objectives appear only when present. Objectives are
a flat, independent track with no Plans or graph; completion is
`/spades:close O-<id>`.

**Age** is the day count from the marker's `created:` (the moment
`/spades:quick` opened it at `shipping`; replacement-PR rewrites
advance `updated:` and leave `created:` alone). Render `<n> days`
or `<1 day`, prefixed `⚠ ` at 14 days or more — the marker is
overdue for `/spades:close Q-<id>` whatever the PR column says.

## Step 3 — Per-Scope detail

```
### S-add-ai-helper-bot — Add AI Helper Bot

Phase: Delivering (2/4 plans shipped)
Project: closed-door-security-website
Priority: high

Plans (dependency order):

  ✓ P-create-initial-mastra-bot-28sD    [shipped]    code   ai
  ✓ P-rag-pipeline-lookup-3HyD-28sD     [shipped]    code   ai
  ⏵ P-deploy-bot-9XaZ-3HyD-28sD         [delivering] code   ai
  ⊘ P-launch-announcement-7QkP-9XaZ     [draft]      artefact human
         └─ blocked: waiting for P-deploy-bot-9XaZ to pass evaluation or ship
```

Symbols: `✓` shipped · `⏵` in progress (delivering / evaluating /
shipping) · `▷` ready (approved, dependencies ready per § Scope Worktrees) ·
`◐` partial (a PARTIAL verdict) · `⊘` blocked · `⌧` rejected. Columns after the
ID: status, `deliverable_type`, `delivery`.

A non-terminal Plan is blocked when any `depends_on` sibling is not ready
per § Scope Worktrees; show the blocking edge inline. Recommend a
`▷ ready` Plan for delivery.

## Step 4 — Recommendation

The one or two most useful next actions:

- `▷ ready` Plan → `/spades:deliver P-…`
- PARTIAL verdict → `/spades:deliver P-…` to apply the fixes
- `evaluating` with PASS → deliver/evaluate remaining code siblings first;
  `/spades:ship P-…` when the shared Scope PR is ready
- `shipping` with `PR opened:` or `MR opened:` → `/spades:close P-…`
- Scope with no Plans → `/spades:plan S-…`
- `delivery: undecided` → re-run `/spades:approve P-…`
- Quick item at `shipping` for 14+ days → `/spades:close Q-<id>`

### Drift (`backend: linear`)

After the recommendation, when the probe found mismatches:

```
### Linear drift (N)

⚠ S-add-newsletter — local `delivering`, Linear `completed` (Done).
    When every Plan under it is `shipped` or `rejected`, with at
    least one `shipped`, run /spades:close S-add-newsletter (Pass)
    to roll up locally; while a Plan is still in flight, set Linear
    to match the local file and take that Plan through its own
    phases.
```

Omitted when empty; *"⚠ Drift probe skipped — Linear unreachable.
Showing local view only."* when skipped. Advisory.

## Step 5 — Empty state

```
No active SPADES work for project "<slug>".

  /spades:scope <title>    — start a new Scope
  /spades:list all         — see done and abandoned work
```

## Step 6 — Output

**CLI mode** — write Steps 2–5 to `.spades/.tmp/status.md` as Markdown,
with each Scope's Plan list and the commands of the empty state in fenced
code blocks, show the file in the CLI review pane, and print Step 4's
recommendation as the brief. When it is not shown, print Steps 2–5; for 50+
Scopes, print the summary first and stream the detail.

**HTML mode** — dispatch `worker-html-status` per
`docs/FRAMEWORK.md § worker-html-*`, running the drift probe in
parallel with the render:

- `open_path`: the absolute `output_path` for this skill’s initial review
  presentation; `null` for refreshes or background use, per
  `docs/FRAMEWORK.md § Review-page ownership`.
- `template_path`: `${CLAUDE_PLUGIN_ROOT}/skills/status/template.html`
- `output_path`: `.spades/.tmp/status.html`
- `frontmatter`: `{ project_slug, rendered_at, plugin_version }`
- `blocks`:
  - `objective-banner` — the project's sole `open` Objective
    `{ id, title }` when exactly one exists, else `[]`
  - `ready-items` — `▷` Plans. Fields: `id, title, status, href`.
  - `in-flight-items` — `⏵` Plans. Same fields.
  - `blocked-items` — `⊘` Plans; adds `blocked_by`.
  - `plan-nodes` — every Plan in topological order. Fields:
    `indent` (tree prefix such as `└─ `), `id, title, status,
    depends_on`.

Required markers: `objective-banner`, `ready-items`,
`in-flight-items`, `blocked-items`, `plan-nodes`. Then print the
one-line brief with the path (and the `file://` fallback when the
open failed).
