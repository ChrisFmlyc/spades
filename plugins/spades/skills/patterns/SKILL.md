---
name: patterns
description: Creates or maintains PATTERNS.md, the project's APPROVED conventions (code organisation, error handling, testing, naming) and the verification steps that prove a change works. Use when someone says "set up PATTERNS.md", "document our conventions", "update the patterns doc", "add verification steps to PATTERNS.md", or when PATTERNS.md is missing, unfilled or stale. Runs the project's build and test commands only on the human's yes, and records each section once they confirm it.
version: 1.7.0
---

# /spades:patterns

You are helping a human create or maintain `PATTERNS.md` — the
durable list of approved patterns and conventions the team follows
when writing code, and of the steps that prove a change works. A root
reference document, peer to `INTENT.md`, `ARCHITECTURE.md`, and
`ANTI-PATTERNS.md`, that `/spades:plan` and `/spades:review`'s
architecture strategist cross-check Plans against.

Read `docs/FRAMEWORK.md` § Asking the Human, § Project Verification and
§ Output Format before running.

### Output format

- **Both modes** — `PATTERNS.md` at the repo root, the canonical
  record.
- **HTML mode** — additionally two renders from
  `${CLAUDE_PLUGIN_ROOT}/skills/patterns/template.html`: a
  persistent `.spades/patterns.html` and a transient
  `.spades/.tmp/patterns.html` opened as the review surface for the
  assembled document. The per-section conversation stays in the
  terminal.
- **CLI mode** — each section, as it will read, is written to
  `.spades/.tmp/PATTERNS.md` and shown in the CLI review pane
  (`docs/FRAMEWORK.md § CLI review pane`) before its confirmation
  question, and `PATTERNS.md` is shown once it is written. The brief prints the
  write confirmation and the `Next:` line.

A committed root document; no backend mirror.

## Human confirmation

The team's conventions are their decisions; capture them. You may
ask, reflect back, propose structure, suggest wording, and, in
Create mode, offer an explicitly labelled draft inferred from a
representative sample of the codebase (test files, error-handling
shape, file layout). Every section lands only after the human
actively confirms it. A convention the team does not follow is a
question, not a line.

## What `PATTERNS.md` is

It owns **approved conventions** — "we do X" — and the project's
**verification steps**. The dual of the conventions,
`ANTI-PATTERNS.md`, owns "we don't do Y". How the system is built is
`ARCHITECTURE.md`; why it exists is `INTENT.md`; style minutiae
(semicolons, tabs) belong in a formatter config.

## Inline template

The scaffold `/spades:setup` writes and Create mode fills. Exactly
this shape:

```markdown
---
last_reviewed: YYYY-MM-DD
---

# Patterns

## Code Organisation

<!-- How the codebase is structured. Feature folders vs layers?
     Where does shared code live? What's the import boundary
     between modules? -->

## Error Handling

<!-- How does the codebase express failures? Result types?
     Exceptions? Where are errors logged vs surfaced? How does
     the boundary between trusted/untrusted layers handle
     validation? -->

## Testing

<!-- Test-first? Characterization-first? Which layer of the
     pyramid (unit/integration/e2e) carries the most weight?
     What's a "good" test in this codebase? Which changes need more
     checking than the rest, such as a migration? -->

## Naming

<!-- Conventions for files, functions, types, variables, branches,
     commits. Capture what's actually consistent in the
     codebase, not what's aspirational. -->

## Verification

<!-- How a change is proved to work: the exact build, test and run
     commands, then how to exercise the running product and the
     result to see. One step per bullet, in the order they are run.
     A project with nothing to run lists its checks. -->
```

The placeholder comments stay when the human starts blank. Each
convention is one bullet with a bold short title — `- **Title.**
explanation.` — so the renderer can card and count them. A
verification step has the shape in `docs/FRAMEWORK.md § Project
Verification → Steps`.

## Modes

Inspect `./PATTERNS.md`: **Missing** → Create; **unfilled** (two or
more placeholder comments) → Create in place; **filled** → Edit.
Ask which mode applies when ambiguous.

**Create.** Ask: **Draft a starting point inferred from the
repo, then I correct it** *(Recommended)* / **Start blank**.

**Edit.** Read the existing file first, then ask how far
the edit goes: **Refresh `last_reviewed` only** / **Revise
specific sections** / **Full review pass**. Untouched sections are
preserved. When the Verification section is missing or not filled,
say so and put **Add the Verification section** first, marked
*(Recommended)*.

## Conversational style

One section at a time. Probe vague answers ("we test things" — which
style, which layer, what does coverage look like?). Suggest sharper
wording. Capture what is real rather than aspirational: with 30%
coverage, the pattern is "we test the payment path well; elsewhere
is best-effort", not "we test-first". A convention half the codebase
breaks is not a pattern.

## The five sections

A locked schema.

1. **Code Organisation** — feature folders or layers, where shared
   code lives, import boundaries, the house style for a new feature.
2. **Error Handling** — result types or exceptions, where errors are
   logged versus surfaced, validation at trust boundaries.
3. **Testing** — the approach, the layer that carries the weight,
   what a good test looks like concretely, and the changes that need
   more checking than the rest.
4. **Naming** — files, functions, types, variables, branches,
   commits.
5. **Verification** — the steps that prove a change works, drafted as
   § Drafting Verification sets out.

## Drafting Verification

The steps are the project's own commands, so they come from the
repository and the human.

1. **Find the commands.** Read the package manifests and build files
   (`package.json` scripts, a `Makefile`, `pyproject.toml` and the
   like), the CI configuration, and the README's build and run
   instructions. Draft one step for each command and say where it came
   from. Where two sources give different commands for one step, show
   both and ask which is right. Propose `(human)` for a step `docs/FRAMEWORK.md § Project
   Verification → Who runs a step` names, going by the script or
   recipe behind an alias such as `npm test` or a `make` target. In a
   blank start the human gives the commands, and the steps below apply
   to those.
2. **Offer a run.** List the build, test, lint and typecheck commands
   that work on the checkout alone, each with the script or recipe it
   runs, and ask: **Run these now to check them** *(Recommended)* /
   **Record them unverified**. A command stays off the list when it,
   or the script or recipe behind it, needs a credential or a service
   outside this machine, or deploys, publishes, migrates or deletes
   anything. `(human)`, Run and Exercise steps stay off it too.
3. **Run on a yes.** Run each listed command from the directory its
   step gives and note the output that shows its pass. Show a command
   that fails with its output, and ask the human how that step should
   read.
4. **Mark what was not seen.** A drafted or changed step that this run
   did not see pass takes the `unverified` mark, in the form § Steps
   of that contract gives. When the human says they ran a step and
   what it showed, the mark comes off.
5. **Confirm.** Present the section for the human's confirmation, as
   for every section. Name each step proposed `(human)`, and say that
   agents run every other step as written; the human settles which
   steps carry the mark.

## `last_reviewed`

Set to today's date on every Create and every meaningful Edit,
including a "still accurate" pass.

## Writing the file

Write `./PATTERNS.md` once the human has confirmed every section in
play.

**HTML mode** — after the write, dispatch two `worker-html-patterns`
sub-agents in one wave per `docs/FRAMEWORK.md § worker-html-*`,
shared content and `open_path`, different `output_path`: `.spades/patterns.html`
(persistent) and `.spades/.tmp/patterns.html` (transient, opened).

- `open_path`: the absolute `.spades/.tmp/patterns.html` path for initial
  presentation when this document is the active task; `null` for refreshes
  or background use. Both workers inherit it per § Review-page ownership.
- `template_path`: `${CLAUDE_PLUGIN_ROOT}/skills/patterns/template.html`
- `frontmatter`: `{ project_slug, last_reviewed, rendered_at,
  plugin_version }`
- `rule_count` *(scalar)*: total conventions across the four
  convention sections
- `blocks`:
  - `code-organisation-rules`, `error-handling-rules`,
    `testing-rules`, `naming-rules` — one card per bullet under the
    matching section. Fields: `title` (the bold lead), `text_html`
    (the rest).
  - `verification-rules` — one card per Verification step, with the
    same fields; `[]` when the section is missing or not filled.
  - `objective-banner` — the project's sole `open` Objective
    `{ id, title }` when exactly one exists, else `[]`.

Required markers: the five `*-rules` blocks.

## Brief

**HTML mode** (report “opened” only from `opened: true`; if opening was
requested but failed, link that selected page for manual opening. With
`open_path: null`, report the write only):

```
✓ PATTERNS.md written (last reviewed YYYY-MM-DD)
○ .spades/.tmp/patterns.html opened in browser
Next: /spades:anti-patterns · /spades:scope <title>
```

**CLI mode:** the write confirmation and the same `Next:` line, with the
written document in the pane.
