---
name: learn
description: Captures a learning from completed work and stores it under .spades/learnings/ so future Plans can reference it. Use when someone says "capture a learning", "record what we learned", "log this learning", "we should remember this", or after an Evaluate phase reveals something worth carrying forward. Also use with `--refresh` to archive stale or contradictory learnings.
version: 5.1.0
---

# /spades:learn

Capture lessons from completed work as structured entries under
`.spades/learnings/`. `/spades:plan` surfaces them for related Scopes.

Learning records are local for both backends. The mandatory leads handoff
may separately mirror public-safe discoveries using the configured backend.

Read `docs/FRAMEWORK.md` § .spades/ Local Layout (the learning
schema), § Asking the Human, and § Output Format before running.

### Output format

- **Both modes** — `.spades/learnings/YYYY-MM-DD-<slug>.md` (or
  `private/` beneath it), the canonical record.
- **HTML mode** — additionally the `.html` companion at the same
  path, rendered from `${CLAUDE_PLUGIN_ROOT}/skills/learn/template.html`
  by `worker-html-learning` and auto-opened as the review surface;
  iteration is a targeted `.md` edit plus a re-render.
- **CLI mode** — the draft is written to
  `.spades/.tmp/YYYY-MM-DD-<slug>.md` and shown in the CLI review pane
  (`docs/FRAMEWORK.md § CLI review pane`) before the correction
  question; the record is written after it.

## Pre-Flight

Read `.spades/config` for `project:` (the default `scope_ref`
resolver) and `review_format:`. A missing config still runs the
skill; mention `/spades:setup` for the rest of the loop.

## Two modes

| Mode | When |
|---|---|
| capture (default) | After Evaluate, or any time during delivery, when something is worth remembering for future work. |
| `--refresh` | Periodic housekeeping (quarterly at most): archive stale entries, resolve contradictions. |

One learning per run. Three lessons are three runs.

## Storage

```
.spades/learnings/YYYY-MM-DD-<short-slug>.md          # public-safe
.spades/learnings/private/YYYY-MM-DD-<short-slug>.md  # gitignored
```

```yaml
---
title: One-line summary of what was learned
area: scope | plan | approve | deliver | evaluate | ship | other
tags: [tag1, tag2, tag3]
created: YYYY-MM-DD
status: active
public_safe: true
scope_ref: S-add-ai-helper-bot          # optional
plan_ref: P-rag-pipeline-lookup-3HyD    # optional
---
```

```markdown
## What we learned

Specific: "X has property Y that bit us because Z", not "be more
careful with X".

## Why it matters for future work

How this changes the next Plan; what future Scopes should account
for. Link code, docs, or prior issues where helpful.
```

## Capture flow

1. **Read the context.** A Scope or Plan ID in the request becomes
   `scope_ref` / `plan_ref`; a file path or area pre-fills `area`.
2. **Draft the whole learning** from the conversation so far, and
   choose a slug that reads well (`onboarding-must-be-idempotent`).
   CLI mode shows the draft in the CLI review pane before the
   correction question; HTML mode presents it on the page written at
   Step 4. The CLI draft can hold private detail, so before writing it make
   sure `.spades/.tmp/.gitignore` holds the line `*`. Git then ignores
   the whole folder, with or without SPADES setup.
3. **Classify** — ask:
   - **Public-safe — commit to `.spades/learnings/`** — fine in a
     public fork.
   - **Private — `.spades/learnings/private/`** — names internal
     systems, customers, credential paths, security detail. In
     doubt, private; downgrading later is cheap.
   - **Skip — don't capture.**

   Once the human has chosen, delete the CLI draft: straight away on
   Skip, otherwise when Step 4 has written the record.
4. **Write** the `.md` at the public or private path, under the
   draft's slug. In HTML mode dispatch `worker-html-learning` in the
   same wave per `docs/FRAMEWORK.md § worker-html-*`:
   - `open_path`: the absolute `output_path` for this skill’s initial review
     presentation; `null` for refreshes or background use, per
     `docs/FRAMEWORK.md § Review-page ownership`.
   - `template_path`: `${CLAUDE_PLUGIN_ROOT}/skills/learn/template.html`
   - `output_path`: the `.md` path with `.html`
   - `frontmatter`: `{ id, title, area, status, created,
     public_safe, project }`, embedded verbatim in
     `<script id="spades-frontmatter">`; `project` optional
   - `blocks`:
     - `objective-banner` — the project's sole `open` Objective
       `{ id, title }` when exactly one exists, else `[]`
     - `tags-items` — one per tag. Field: `tag`.
     - `related-items` — one per related link. Fields: `text, href`.
     - `audit-events` — one per audit entry. Fields: `date, desc`.
   - `prose_sections`: `{ what_we_learned_html, why_it_matters_html }`

   Required markers: `objective-banner`, `tags-items`,
   `related-items`, `audit-events`.
5. **Complete the mandatory leads handoff below, then brief.**

   HTML mode:

   ```
   ✓ Learning captured: YYYY-MM-DD-<slug>.md
   ○ .spades/learnings/YYYY-MM-DD-<slug>.html opened in browser
   Next: /spades:status — see what else is in flight
   ```

   CLI mode: the write confirmation and the same `Next:` line. A private
   learning's brief names the private path.

## Refresh flow (`--refresh`)

Learnings decay: technology shifts, the team changes approach, two
entries contradict. Refresh is a human-gated housekeeping pass.

1. **Flag contradictions first.** Scan pairs of active learnings
   whose tag sets have Jaccard similarity ≥ 0.5 (`|A ∩ B| / |A ∪ B|`
   over case-insensitive, de-duplicated tags) and whose titles
   appear to contradict ("prefer X over Y" and "prefer Y over X").
   Surface qualifying pairs for the human to resolve. With
   `review_format: cli`, the default, first call the `show` tool of the
   CLI review pane on each file of the pair.
2. **List active learnings older than 180 days** (`find
   .spades/learnings -name '*.md' -not -path '*/private/*'`, plus
   private on request), cross-referencing `created:`.
3. **Per candidate** show its title, age and body — in CLI mode, its `.md`
   in the CLI review pane with the age in the question — then ask: **Keep
   active** / **Archive** (`status: archived`; stays on disk,
   skipped by `/spades:plan`) / **Delete** (factually wrong entries
   only; archive when uncertain).

Every archive, delete, and contradiction resolution is the human's
explicit choice.

## Quality check

- [ ] The title reads well out of context.
- [ ] `area` is the most applicable bucket.
- [ ] `tags` name the technology, the pattern, and the problem class
      — future Plans match on them.
- [ ] "What we learned" is specific.
- [ ] "Why it matters" says what someone does differently next time.
- [ ] A private learning is under `private/`.

## Mandatory completion handoff

After capture, Skip or `--refresh`, run the dedicated Leads worker and
verify its receipt per `docs/FRAMEWORK.md § Leads handoff`. Supply the
learning context, privacy classification, discoveries and earlier captures
with their observation keys. Record the receipt with a captured learning;
for Skip or refresh, include it in the brief. Report the IDs, source paths
and pending publication or mirror work before returning or advancing.
