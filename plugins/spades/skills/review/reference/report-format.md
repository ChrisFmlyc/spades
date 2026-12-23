# Review report format

Read this at "Presenting the report" in `skills/review/SKILL.md`. It
owns the envelope schema, the dispatch-mode banner, the tiered
digest, and the persisted report — how the panel's output is shaped.
The merge that produces the findings is SKILL.md's job.

## Contents

- Report envelope — its fields, where each artefact carries them, and
  the Plan stamp
- Dispatch-mode banner — the three-point agreement check
- Tiered digest — ordering, budgets, both shapes
- Persisted report — canonical `.md`, `worker-html-review`,
  failure fallback

---

## Report envelope

The digest carries the envelope as a JSON code block immediately after
the banner. The persisted report carries the same fields as its
frontmatter.

```json
{
  "schema_version": "3.0.0",
  "dispatch_mode": "subagent-dispatch",
  "personas_spawned": 4,
  "personas_completed": 4,
  "findings_total": 0
}
```

| Field | Contract |
|---|---|
| `schema_version` | `"3.0.0"`. Independent of `.spades/version` and of the setup marker. Bumps when the shape of a finding, the envelope's fields, or where an artefact carries them changes. |
| `dispatch_mode` | `subagent-dispatch` \| `sequential-inproc` \| `degraded`; the banner's value. |
| `personas_spawned` | Personas actually invoked: `4`. |
| `personas_completed` | Personas whose `spades-findings` block parsed. Counted, not estimated; a parse failure shows its prose and does not count. |
| `findings_total` | Length of the merged list after convergence. Counted. |

**Plan targets get a stamp.** Write `panel_blocking`, `panel_major`,
`panel_minor` (merged counts by severity) into the Plan's
frontmatter. The Plan template reads them; absent, it shows
`not run`.

## Dispatch-mode banner

`Dispatch mode: <value>` is the first line of the digest, and the first
line under the persisted report's heading. The title follows the mode,
as the digest's section title and as the report's `# ` heading:

| Mode | Digest | Persisted report |
|---|---|---|
| `subagent-dispatch`, `sequential-inproc` | `PANEL SECOND OPINION` | `# Panel second opinion: <target>` |
| `degraded` | `SINGLE-CONTEXT SIMULATION (degraded)` | `# Single-context simulation (degraded): <target>` |

`<target>` is the reviewed artefact's ID, or its title without one. In
a `degraded` artefact the framing prose of its digest shape below comes
before anything the personas said; it describes the run as a single
context re-prompted per persona.

**Three-point agreement.** The banner line, the envelope's
`dispatch_mode`, and the title agree. A reader confirms a
genuine multi-context panel by checking all three; disagreement
means the report is malformed. This holds in the digest and the
file alike, and is what lets a consumer citing "multi-persona
review" in an audit trail know what produced it.

## Tiered digest

The digest is the short form of the report that goes in the chat, when
SKILL.md § Output format or § Failure fallback below calls for it. Order:

1. Banner and envelope.
2. Section title.
3. **Persona summaries** — each persona's prose verbatim, so the
   human sees each view unfiltered.
4. **Convergence** — every merged finding with a non-empty
   `also_flagged_by`, in full.
5. **Blocking and major** — every `blocking` finding in full, always;
   `major` findings fill a budget of roughly 5–7 findings total
   (convergence and blocking count toward it); overflow collapses
   to `+N more major finding(s) — see full report`.
6. **Minor** — one count line: `N minor finding(s) — see full
   report`.
7. `Full report: <path>`.

### Shape — `subagent-dispatch` or `sequential-inproc`

````
Dispatch mode: subagent-dispatch

```json
{"schema_version":"3.0.0","dispatch_mode":"subagent-dispatch",
 "personas_spawned":4,"personas_completed":4,"findings_total":14}
```

PANEL SECOND OPINION
════════════════════════════════════════════════════════════

Summary from each persona (their own words, verbatim):

─── scope-guardian ─────────────────────────────────────────

  <prose summary>

─── architecture-strategist ────────────────────────────────

  <prose summary>

─── security-lens ──────────────────────────────────────────

  <prose summary>

─── adversarial-reviewer ───────────────────────────────────

  <prose summary>

Convergence — separate personas on the same concern:

  [major, also_flagged_by ×2] security-lens — <message>
    refs: Plan Task 2
    also_flagged_by: [adversarial-reviewer, architecture-strategist]

Findings — every blocking in full; major up to the inline budget:

  [blocking] architecture-strategist — <message>
    refs: ANTI-PATTERNS.md#..., Plan Task 4
  [major]    scope-guardian — <message>
    refs: Plan Task 3
  +3 more major finding(s) — see full report.
  9 minor finding(s) — see full report.

Full report: .spades/reviews/s-add-ai-helper-bot-2026-05-17.md

════════════════════════════════════════════════════════════
````

### Shape — `degraded`

````
Dispatch mode: degraded

```json
{"schema_version":"3.0.0","dispatch_mode":"degraded",
 "personas_spawned":4,"personas_completed":4,"findings_total":14}
```

SINGLE-CONTEXT SIMULATION (degraded)
════════════════════════════════════════════════════════════

This report was produced by re-prompting a single model context with
each persona's priming in turn — it is NOT a multi-context review.
Consumers relying on separate reviewer contexts should treat
findings as lower-confidence than the headline severity suggests.

Summary from each persona-prompted run (verbatim):

  <four sections, as above>

Convergence — runs that landed on the same concern:

  ...

Findings — every blocking in full; major up to the inline budget:

  ...
  +N more major finding(s) — see full report.
  N minor finding(s) — see full report.

Full report: .spades/reviews/s-add-ai-helper-bot-2026-05-17.md

════════════════════════════════════════════════════════════
````

## Persisted report

Written on every run, `degraded` included, before the digest is
presented.

### Canonical `.md` (both modes)

- **Path:** `.spades/reviews/<slug>-<date>.md` — `<slug>` the
  reviewed artefact's ID lower-cased (`s-add-ai-helper-bot`), or a
  short kebab-case slug of its title without one; `<date>`
  `YYYY-MM-DD`.
- **Collision:** a repeat run on the same date appends `-2`, `-3`, …
  Each run is its own audit record.
- **Contents:** the envelope, the title, the banner, every persona's
  prose verbatim, every merged finding at every severity in full,
  and the cross-model synthesis, as Markdown that reads well in the
  review pane:

  ```markdown
  ---
  schema_version: "3.0.0"
  dispatch_mode: subagent-dispatch
  personas_spawned: 4
  personas_completed: 4
  findings_total: 14
  ---

  # Panel second opinion: S-add-ai-helper-bot

  Dispatch mode: subagent-dispatch

  ## Findings

  ### Blocking

  - **architecture-strategist** — <message>
    Refs: ANTI-PATTERNS.md#…, Plan Task 4. Also flagged by:
    adversarial-reviewer.

  ### Major

  ### Minor

  ## Summaries

  ### scope-guardian

  <prose summary>

  ## Cross-model synthesis

  <the synthesis of SKILL.md § Cross-model synthesis>
  ```

  A severity with no finding has no heading, and a panel with no
  finding at all says so under `## Findings`.
- `.spades/reviews/` is gitignored by default and created lazily on
  first write.

### `worker-html-review` (HTML mode)

Dispatched per `docs/FRAMEWORK.md § worker-html-*` in the same wave
as the `.md` write:

- `template_path`: `${CLAUDE_PLUGIN_ROOT}/skills/review/template.html`
- `output_path`: `.spades/reviews/<slug>-<date>.html`, same slug and
  collision rules
- `frontmatter`: `{ target_id, mode (Scope|Plan|Full),
  personas_count, dispatch_mode, verdict_class, verdict_label,
  blocking_count, major_count, minor_count, nit_count, rendered_at,
  plugin_version, project }`, embedded verbatim in
  `<script id="spades-frontmatter">`. `project` is optional (the
  template falls back to `—`). `verdict_class` is a CSS class the
  template styles — `clean` / `no-blocking` green the BLOCKING deck
  number; `verdict_label` is the human string beside it. The four
  `*_count` scalars are numbers, `0` when zero.
- `blocks`:
  - `objective-banner` — 0 or 1 item `{ id, title }` per
    `docs/FRAMEWORK.md § Objective banner`, from the reviewed
    target's `strategy_link` (a Scope's, or a Plan's parent
    Scope's); else `[]`.
  - `persona-cards` — one per persona. Fields: `persona_id,
    persona_class, findings_count, summary_html`. `persona_class`
    is a CSS class colouring the card's spine.
  - `findings` — one per merged finding, every severity. Fields:
    `severity, title_html, source, body_html`. `severity` is a CSS
    class.
  - `convergence-cards` — one per cluster. Fields: `title,
    corroborated_by, desc_html`.

The template has no synthesis placeholder; the cross-model synthesis
lives in the `.md` and the digest. Field names are the template's:
the worker substitutes them literally, so a wrong name renders as
visible placeholder text or a broken class.

Required markers: `persona-cards`, `findings`, `convergence-cards`.

### Failure fallback

A failed persistence write never aborts the review. Say so inline
(`Full report: write failed — <reason>`) and continue. When the `.md`,
or in HTML mode the `.html`, was not written, the digest goes in the chat.
