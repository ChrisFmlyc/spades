---
name: review-rules
description: Creates or maintains REVIEW.md, the project's rules for reviewing a code change (what counts as an Important finding, the nit cap, paths to skip, re-review limits, and the paths a person signs off), and points CodeRabbit at it in .coderabbit.yaml. Starts from SPADES defaults; the human confirms each section before it is recorded. Use when someone says "set up REVIEW.md", "set up .coderabbit.yaml", "tune what the reviewer flags", or when REVIEW.md is missing or flagged stale.
version: 1.5.0
---

# /spades:review-rules

You are helping a human create or maintain `REVIEW.md` — the rules
every reviewer of a code change in this repository follows: the
fresh-context diff review in `/spades:evaluate` and `/spades:quick`,
review bots, and people. A root reference document, peer to
`INTENT.md`, `ARCHITECTURE.md`, `PATTERNS.md`, and `ANTI-PATTERNS.md`.

Read `docs/FRAMEWORK.md` § Asking the Human and § Output Format
before running.

### Output format

- **Both modes** — `REVIEW.md` at the repo root, the canonical
  record.
- **HTML mode** — additionally two renders from
  `${CLAUDE_PLUGIN_ROOT}/skills/review-rules/template.html`: a
  persistent `.spades/review-rules.html` and a transient
  `.spades/.tmp/review-rules.html` opened as the review surface for
  the assembled document. The per-section conversation stays in the
  terminal.
- **CLI mode** — each section, as it will read, is written to
  `.spades/.tmp/REVIEW.md` and shown in the CLI review pane
  (`docs/FRAMEWORK.md § CLI review pane`) before its confirmation
  question, and `REVIEW.md` is shown once it is written. The brief prints the
  write confirmation and the `Next:` line.

A committed root document; no backend mirror.

## Human confirmation

How the team's changes are reviewed is the team's decision. You start
from the defaults below, propose changes the repository suggests, and
suggest sharper wording. Every section lands only after the human
actively confirms it.

## What `REVIEW.md` is

It owns **how a change is reviewed**: what blocks a merge, what is
noise, and when a person must look. What the code should look like
is `PATTERNS.md` and `ANTI-PATTERNS.md`; how the system is built is
`ARCHITECTURE.md`. A reviewer checks a change against all of them,
using `REVIEW.md` to decide which findings matter.

### Who reads it

| Reviewer | How it reaches `REVIEW.md` |
|---|---|
| SPADES diff review (`/spades:evaluate`, `/spades:quick`) | Passed to the bundled `review-diff` agent on every review |
| Agents working in the repo | The SPADES block in `AGENTS.md` points them at it |
| Anthropic's Code Review on GitHub | Reads it automatically from the default branch |
| CodeRabbit | Through the code guidelines list in its configuration file (§ Connecting CodeRabbit) |

## Inline template

The scaffold `/spades:setup` writes and Create mode starts from.
Exactly this shape; every section except Project Checks carries a
working default:

```markdown
---
last_reviewed: YYYY-MM-DD
---

# Review Rules

How a change to this repository is reviewed — by the SPADES diff
review, by review bots, and by people.

## Important

- **Missed outcome.** A change that leaves out part of what its Plan, work item or request asks for, or alters something it says stays the same.
- **Correctness.** A wrong result, crash, lost or corrupted data, race, or unhandled failure path the change introduces.
- **Docs and config that lie.** Documentation, configuration, or prompts that contradict what the code does, or route something to the wrong place.
- **Security.** Injection, exposed secrets, missing authorisation, or unvalidated input crossing a trust boundary.
- **Broken contracts.** A change that breaks a documented interface, schema, command, or file format that others rely on.

## Nits

- **Five at most.** Report up to five nits per review, strongest first.
- **Never blocking.** A nit never holds up a merge.
- **Tooling owns style.** Formatting and style a formatter or linter enforces are not reported.

## Skip

- **Generated and vendored files.** Lockfiles, build output, vendored dependencies, and generated code.
- **SPADES records.** The `.spades/` audit records and their HTML renders.

## Writing Findings

- **Cite file and line.** Every finding names the file and line of its evidence: a line of code, a line the diff removes, or, for a deliverable the change never creates, the line of the Plan or work item that names it, or that record's issue identifier when it lives in an issue tracker. An earlier finding with no current line keeps the place it was first reported.
- **Show the proof.** Every finding says how to see the failure: a test that fails as it stands, the lines to read in order with the input that reaches the failure, a command to run, or the line of the record or rule the change falls short of.
- **Unconfirmed apart.** A suspected defect with no place or no proof is reported as unconfirmed, with where the reviewer looked. It never blocks the change.
- **Summary first.** A review opens with its count by severity, or states "No issues found."
- **Name the class.** Each finding names its bug class and lists every instance, so one fix covers them all.
- **Label pre-existing.** A defect that exists without the change is labelled pre-existing and never blocks the change. A defect the change causes is introduced, including one that surfaces in unchanged code such as a caller.

## Re-review

- **New commits only.** After the first round, a review covers only the commits since the last review.
- **Checked before it is acted on.** Whoever answers a finding, from a person or a bot, first reads the lines it cites and checks whether they show the problem.
- **Every Important finding gets an answer.** Fixed, with the commit; contested, with evidence the reviewer can read; escalated to a person; or pre-existing, with where it is tracked.
- **No repeats.** An earlier finding is not reported again once a review verifies its fix or accepts the evidence against it, or a person resolves it.
- **Open Important findings stay.** An earlier Important finding, answered or not, stays in the result as Important until a review settles it or a person resolves it.
- **Rethink after three rounds.** When Important findings remain after three rounds, the reviewer recommends reconsidering the approach rather than another patch.

## Human Sign-off

- **CI and release.** `.github/workflows/` and release or deploy configuration.
- **Access control.** Authentication, authorisation, and permission code.
- **Secrets.** Code and configuration that store, load, or rotate credentials.
- **Scanner exceptions.** `.wiz` and any other file that marks a security scanner's finding as a false positive or an accepted risk.

## Project Checks

<!-- List the checks specific to this project that a reviewer makes
     on every change, each with its reason. Then list the changes that
     need a closer look, such as a migration, each with its reason. -->
```

Each rule is one bullet with a bold short title — `- **Title.**
explanation.` — so the renderer can card and count them. Paths in
Skip and Human Sign-off may be written as globs (`docs/generated/**`).

## Modes

Inspect `./REVIEW.md`: **Missing** → Create; **present** → Edit. The
scaffold `/spades:setup` writes already holds the defaults, so a
first tuning pass on it runs in Edit.

**Create.** Ask: **Tune the defaults section by section**
*(Recommended)* / **Write the defaults as they are**.

**Edit.** Read the existing file first, then ask how far the edit
goes: **Refresh `last_reviewed` only** / **Revise specific sections**
/ **Add a rule** (free-form, in the human's own wording) / **Full
review pass**. Untouched sections are preserved.

## Tuning a section

One section at a time, in the schema's order. Show the section's
current rules in the CLI review pane and ask: **Keep these**
*(Recommended)* / **Change them** (the human describes the change
under *Other*) / **Leave this section empty**.

Bring evidence from the repository into the proposal, labelled as
inferred:

- **Skip** — generated or vendored paths that exist here
  (`dist/`, `vendor/`, `*.lock`, `*.generated.*`).
- **Human Sign-off** — the concrete paths behind each default, such
  as the workflow files present, the directories holding
  authentication or secret handling, and the exceptions file of the
  configured `security_tool:` (`.wiz` for `wiz`).
- **Project Checks** — recurring review findings: Leads and learnings
  that describe the same class of problem more than once,
  `PATTERNS.md` conventions a diff can visibly break, and the risky
  areas that earn a closer look, such as a migrations directory.

Probe vague rules. "Don't be noisy" cannot be checked; "five nits at
most, none for formatting" can. A rule the team would not act on
stays out.

## The seven sections

A locked schema.

1. **Important** — what a reviewer reports as blocking. Each entry
   names a class of defect, not a single file.
2. **Nits** — what non-blocking findings look like and how many a
   review carries.
3. **Skip** — paths and file kinds a reviewer leaves alone.
4. **Writing Findings** — the shape of every finding, the proof it
   carries, what is reported as unconfirmed, and the review's opening
   line.
5. **Re-review** — how later rounds narrow to new commits, have each
   finding checked and each Important finding answered, avoid repeats,
   carry open Important findings, and end.
6. **Human Sign-off** — paths whose changes a person approves.
   `/spades:evaluate` adds a Human row for any changed path listed
   here.
7. **Project Checks** — checks particular to this project, each with
   its reason, and the changes that need a closer look.

## `last_reviewed`

Set to today's date on every Create and every meaningful Edit,
including a "still accurate" pass.

## Writing the file

Write `./REVIEW.md` once the human has confirmed every section in
play.

**HTML mode** — after the write, dispatch two
`worker-html-review-rules` sub-agents in one wave per
`docs/FRAMEWORK.md § worker-html-*`, shared content and `open_path`,
different `output_path`: `.spades/review-rules.html` (persistent) and
`.spades/.tmp/review-rules.html` (transient, opened).

- `open_path`: the absolute `.spades/.tmp/review-rules.html` path for
  initial presentation when this document is the active task; `null`
  for refreshes or background use. Both workers inherit it per
  § Review-page ownership.
- `template_path`: `${CLAUDE_PLUGIN_ROOT}/skills/review-rules/template.html`
- `frontmatter`: `{ project_slug, last_reviewed, rendered_at,
  plugin_version }`
- `rule_count` *(scalar)*: total rules across the seven sections
- `signoff_count` *(scalar)*: rules under Human Sign-off
- `blocks`:
  - `important-rules`, `nit-rules`, `skip-rules`, `finding-rules`,
    `rereview-rules`, `signoff-rules`, `project-rules` — one card per
    bullet under the matching section. Fields: `title` (the bold
    lead), `text_html` (the rest).
  - `objective-banner` — the project's sole `open` Objective
    `{ id, title }` when exactly one exists, else `[]`.

Required markers: the seven `*-rules` blocks.

## Connecting CodeRabbit

CodeRabbit reads `AGENTS.md` and `CLAUDE.md` as code guidelines and
reads further files only through its configuration file: the first of
`.coderabbit.yaml`, `.coderabbit.yml` and `.coderabbit.config.ts` that
exists, and that one alone. When `.spades/config` has
`review_tool: coderabbit`, the repository has a CodeRabbit file, or the
human says CodeRabbit reviews it, and that file does not list
`REVIEW.md` yet, ask:
**Add REVIEW.md to CodeRabbit's code guidelines**
*(Recommended)* / **Leave CodeRabbit's configuration as it is**.
When the repository has no CodeRabbit file, first show the full content of
the `.coderabbit.yaml` that adding creates. CLI mode writes it in a code
block to `.spades/.tmp/coderabbit.md` and shows that file in the CLI review
pane; HTML mode puts it in the message directly above the question.

On add:

- **No CodeRabbit file** → create `.coderabbit.yaml` with exactly this
  content:

  ```yaml
  inheritance: true
  reviews:
    profile: chill
    auto_review:
      enabled: true
      auto_incremental_review: true
      base_branches:
        - "^staging$"
  knowledge_base:
    code_guidelines:
      filePatterns:
        - "REVIEW.md"
  ```

  - `inheritance: true` keeps the settings the repository takes from
    CodeRabbit's dashboard, which a file without it replaces.
  - The profile of a file this skill creates is always `chill`:
    `REVIEW.md` decides which findings matter.
  - CodeRabbit reviews pull requests into the default branch on its own,
    and `base_branches` adds the ones into `staging`. After the first
    review of a pull request, a later one covers only the new commits.
- **A file that sets only `remote_config`** → leave it as it is, and ask
  the human to add `REVIEW.md` to the code guidelines in the file it
  points to.
- **Any other CodeRabbit file** → add `REVIEW.md` to the list its schema
  version uses, and keep every other key and pattern as it is, the
  review profile included:
  - `version: 3` → `reviews.behavior.code_guidelines.filePatterns`
  - `version: 2` or no `version` →
    `knowledge_base.code_guidelines.filePatterns`

  Where the file has `enabled: false` beside that list, tell the human
  that `REVIEW.md` takes effect once they turn code guidelines on.

The change lands in the same commit as `REVIEW.md`. Claude Code's
local `/code-review` follows `CLAUDE.md`; in a SPADES repository the
diff review in `/spades:evaluate` and `/spades:quick` carries
`REVIEW.md` to the local review.

## Brief

**HTML mode** (report “opened” only from `opened: true`; if opening
was requested but failed, link that selected page for manual opening.
With `open_path: null`, report the write only):

```
✓ REVIEW.md written (last reviewed YYYY-MM-DD)
✓ .coderabbit.yaml created: chill, incremental reviews into the default branch and staging, lists REVIEW.md as a code guideline   # when created
✓ <CodeRabbit file>: REVIEW.md added to code guidelines   # when added to an existing file
○ .spades/.tmp/review-rules.html opened in browser
Next: /spades:scope <title>
```

**CLI mode:** the write confirmation and the same `Next:` line, with the
written document in the pane.
