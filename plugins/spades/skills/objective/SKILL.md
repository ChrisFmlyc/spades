---
name: objective
description: Creates or edits a SPADES Objective — a coherent strategic action associated with a project (Rumelt/OKR sense), prefixed O-. Use when someone says "create an objective", "set an objective", "add an objective", "new objective", "add a milestone for this project", or "/spades:objective <description>". An Objective is independent of Scopes — it never contains, requires, or gates on one. Closing an Objective is done via /spades:close O-<slug>.
version: 1.5.0
---

# /spades:objective

You are creating or editing an **Objective** — a coherent strategic
action associated with a project, in the *Good Strategy / Bad
Strategy* sense and close to the Objective in OKRs.

An Objective is independent of Scopes: it never contains, requires,
or gates on one, and it does not run the six-phase loop. Its record
is minimal — a title, a 2–4 sentence description, an optional
strategy link — with no acceptance criteria, dates, owners, or
priority; those live upstream. Completing or abandoning one is
`/spades:close O-<slug>`.

Read `docs/FRAMEWORK.md` § Hierarchy → Objectives, § ID Format,
§ .spades/ Local Layout, and § Output Format before running.

### Output format

- **Both modes** — `.spades/objectives/O-<slug>.md`, the canonical
  record.
- **HTML mode** — additionally `.spades/objectives/O-<slug>.html`
  from `${CLAUDE_PLUGIN_ROOT}/skills/objective/template.html` via
  `worker-html-objective`, auto-opened as the review surface;
  iteration is a targeted `.md` edit plus a re-render.
- **CLI mode** — the draft is written to `.spades/.tmp/O-<slug>.md` and
  shown in the CLI review pane (`docs/FRAMEWORK.md § CLI review pane`)
  before the confirmation question; the record is written once the human
  confirms it.

## Pre-Flight

1. **Confirm setup and active project.** Missing config →
   `/spades:setup`; missing `project:` → `/spades:newproject`.
2. **Read `backend:` and `review_format:`.**
3. **Verify the Project is active** per `docs/FRAMEWORK.md § Target
   Resolution → Parent-status precondition`; an `abandoned` or
   `archived` Project is a hard abort for create and edit.
4. **Check `INTENT.md`.** Mention a missing file and proceed.

## Step 1 — Mode

- **Create** (default).
- **Edit** — when the input names an `O-<slug>` ID, a slug, or a
  title that fuzzy-matches an existing Objective.

Fuzzy match via `list_objectives(filter)` for the active project:
score slug substring, title token overlap, and ID prefix; ask with up
to three candidates (**Edit `O-<slug>`
(<title>)** …) plus **Create a new objective**; with no close
candidate, go straight to Create.

## Step 2 — Slug (Create mode)

Same rule as Scopes: lowercase; runs outside `[a-z0-9-]` to a single
hyphen; trim; truncate to 64 characters after `O-`; reject empty, a
leading hyphen, or `..`. *"Q3 Trust Launch"* → `O-q3-trust-launch`.
The ID heads the draft, and Step 3's confirmation covers it.

An existing `.spades/objectives/O-<slug>.md` switches to Edit. With
`backend: linear`, an existing milestone of the same name → ask:
**Bind to the existing milestone** (recommended) / **Create a
separate one** (with a differentiated name).

## Step 3 — Draft and confirm

Draft each field from the request, the conversation so far, and the
project documents, per `docs/FRAMEWORK.md § Asking the Human`:

- **Title.**
- **Objective** — 2–4 sentences describing the coherent strategic
  action or outcome: a coherent action rather than a vague aspiration
  or a task list.
- **Strategy link** (optional) — a URL, ID, or reference to the
  upstream roadmap or strategy item, or a fuller definition. "None"
  when the request names none.

Ask about the Title or Objective together in one message only when
nothing supports a proposal. Confirm the draft with one
question: *Use `O-<slug>` as drafted* *(Recommended)* /
*Change something*, the change arriving through *Other* or a short
follow-up. CLI mode shows the draft in the CLI review pane and asks that
question before the write. HTML mode asks it once Step 4 has opened the
page; a change is then a targeted `.md` edit plus a re-render.

## Step 4 — Write and mirror

### The canonical `.md` (both modes)

```markdown
---
id: O-<slug>
title: "<title>"
project: <active-project-slug>
status: open
strategy_link: <ref or empty>
created: YYYY-MM-DD
updated: YYYY-MM-DD
linear_milestone_id: <id>       # backend: linear, injected after the wave
linear_issue_id: <id>           # backend: linear, injected after the wave
linear_label_id: <id>           # backend: linear, injected after the wave
---

# <title>

## Objective

<the 2–4 sentence description>

## Audit Trail

- YYYY-MM-DD: Objective created.
```

Edit mode applies targeted edits — the `## Objective` body and/or
`strategy_link:`, `updated:` today, and `- YYYY-MM-DD: Objective
edited.` — leaving `status:` to `/spades:close`.

### `worker-html-objective` (HTML mode)

The page is the objective, so it carries no `objective-banner`.

- `open_path`: the absolute `output_path` for this skill’s initial review
  presentation; `null` for refreshes or background use, per
  `docs/FRAMEWORK.md § Review-page ownership`.
- `template_path`: `${CLAUDE_PLUGIN_ROOT}/skills/objective/template.html`
- `output_path`: `.spades/objectives/O-<slug>.html`
- `frontmatter`: `{ id, title, project, status, strategy_link,
  created, updated }`, embedded verbatim in
  `<script id="spades-frontmatter">`
- `linked_count` *(scalar)*: the number of `linked-scopes`
- `blocks`:
  - `linked-scopes` — one per Scope in `.spades/scopes/*.md` whose
    `strategy_link` equals `O-<slug>`. Fields: `id, title, status`.
  - `audit-events` — one per audit entry. Fields: `date, desc`.

Required markers: `linked-scopes`, `audit-events`.

### The wave

Per `docs/FRAMEWORK.md § Sub-agent Dispatch (Fan-Out)`, in one
assistant message, `subagent_type: general-purpose`:

| Sub-agent | Resource owned | Returns |
|---|---|---|
| `worker-file-objective` | `.spades/objectives/O-<slug>.md`, written without the Linear IDs | `{ status: ok }` |
| `worker-html-objective` *(HTML mode)* | `.spades/objectives/O-<slug>.html` | `{ status: ok, path, opened }` |
| `worker-linear-objective` *(`backend: linear`)* | Linear — three objects: **(1)** `save_milestone(project: <linear.project_id>, name: "O-<slug>", description: <objective text>)`; **(2)** `save_issue(team: <linear.team_id>, project: <linear.project_id>, title: "O-<slug> — <title>", description: <objective text>, milestone: "O-<slug>")`, the sister tracking issue whose Done state is the Objective's completion signal; **(3)** the outcome label: ensure a workspace-level label group named `outcome` exists (`issueLabelCreate` with no `teamId`; idempotent — reuse it when found), then `issueLabelCreate(name: "O-<slug>", parentId: <group id>, description: <strategy_link, or the title when empty>)`. Label groups are exclusive, so a Scope can carry at most one outcome. `/spades:close` applies this label to a Scope's parent Issue at roll-up. Carries the resolved worktree context per § Freshness. | `{ status: ok, linear_milestone_id, linear_issue_id, linear_label_id }` |

With `backend: local` the file is the whole Objective. After the
wave: all ok → inject the three Linear IDs into the `.md` (and the
`.html` frontmatter block), record the dispatch mode; file worker
failed → abort, noting Linear objects may be orphaned; HTML worker
failed → keep the `.md`, surface, continue; Linear worker failed →
keep the local file, surface, offer a retry, and say explicitly when
the milestone exists without its sister issue.

## Step 5 — Confirm

```
✓ Objective created: O-<slug>          (or "updated")
✓ Title:             <title>
✓ Project:           <project-slug>
✓ Strategy link:     <ref or "—">
✓ Linear milestone:  O-<slug>          (backend: linear)
✓ Linear issue:      <id> (sister O-)  (backend: linear)
✓ Linear label:      outcome/O-<slug>  (backend: linear)
✓ Status:            open

Next:
  /spades:close O-<slug>   — mark complete when the team lead judges
                             the objective reached (or --abandon)
```

## Edge cases

- **The description reads like a task.** Push back: an Objective is
  a strategic action or outcome. Deliverable work is a Scope.
- **The human wants to attach Scopes.** There is no attachment at
  creation. A Scope records the Objective it delivered against once,
  at `/spades:close` (Scope roll-up), which writes `strategy_link:
  O-<slug>` locally and applies the `outcome/O-<slug>` label to the
  parent Issue in Linear.
- **A milestone exists without its sister issue** (a partial run).
  In Edit mode, offer to create the missing sister issue.
