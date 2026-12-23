---
name: evaluate
description: Checks delivered output against the Scope's acceptance criteria. Returns PASS / PARTIAL / FAIL. Use after `/spades:deliver` has completed delivery, when someone says "evaluate this plan", "evaluate P-…" or "check this against the acceptance criteria", or when a Plan is in status `evaluating`. Quick-path items (`/spades:quick`) skip the full evaluation and validate the PR directly.
version: 3.16.0
---

# /spades:evaluate

You are running the Evaluate gate. Approve validated the plan;
Evaluate validates the output against the Scope's acceptance
criteria. The human owns the verdict in every routing mode.

Read `docs/FRAMEWORK.md` § .spades/ Local Layout, § Target
Resolution, § Asking the Human, § Working Practice, § Project
Verification, and § Output Format before running.

### Output format

The evaluation has two review surfaces in both modes: the locked
verification plan before any check runs (Step 3) and the report
after (Step 6). The verdict itself lives as audit-trail lines on the
Plan's `.md`; that is the AI-readable record.

- **CLI mode** — each surface is a table, written to `.spades/.tmp/` and
  shown in the CLI review pane (`docs/FRAMEWORK.md § CLI review pane`)
  before that step's decision question.
- **HTML mode** — each surface is a page rendered from
  `${CLAUDE_PLUGIN_ROOT}/skills/evaluate/template.html` by
  `worker-html-evaluation` into `.spades/evaluations/` and
  auto-opened; the terminal gets a one-line "opened" nudge. The
  template's `{{spades.mode}}` (`plan` | `report`) sets the page's
  brand, heading, tagline, and title. This skill opens its own two
  pages only; the Plan's `.html` stays closed.

## Pre-Flight

1. **Confirm setup and active project.** Abort otherwise.
2. **Read `backend:` and `review_format:`** from `.spades/config`.
3. **Resolve the target** per `docs/FRAMEWORK.md § Target
   Resolution`. This skill takes a Plan, a Scope (whole-scope
   evaluation), or a Quick item.
   - **ID passed** — `P-…` → Plan; `S-…` → Scope; `Q-…` → Quick
     item, go to § Quick path.
   - **Bare invocation** — ask: *One plan*
     (picker over `delivering` / `evaluating`), *Whole scope* (picker
     over `evaluating`), *Quick item* (glob `.spades/quick/Q-*.md`
     for the active project without an `Evaluate — verdict:` line).
   - **Zero candidates** — no Plans → `/spades:deliver P-…`; no Scopes →
     keep delivering; no Quick items → `/spades:quick`.
4. **Read the target** — Plan plus parent Scope, or Scope plus every
   Plan under it — from the `.md` files.
5. **Verify ancestors active** per § Target Resolution →
   Parent-status precondition; hard abort on an `abandoned` Scope or
   an `abandoned` / `archived` Project. Quick items sit outside the
   hierarchy and skip this.
6. **Read `ARCHITECTURE.md`, `PATTERNS.md`, `ANTI-PATTERNS.md`, and
   `REVIEW.md`** where each exists.
7. **Note the Plan's `delivery:` routing.** It shapes Step 2's
   proposal: AI-delivered Plans skew to AI / Test / Lint verifiers,
   human-delivered to Human / Manual, hybrid follows the per-task
   split.

## Step 0 — Fresh run or resume

Read the Plan's audit trail, recognising completion events per
`docs/FRAMEWORK.md § Delivery audit markers`:

- No `Evaluation started` since the last `Deliver phase complete` →
  fresh run, Step 1.
- Latest `Evaluation started` followed by `AI verification phase
  complete. Awaiting human report on …` (hybrid) or `Verification
  plan written, awaiting human execution.` (human) → resume at
  Step 5.
- Already followed by `Evaluation — verdict:` → verify the completed
  Leads handoff for that verdict, finishing it from stored evidence when
  needed. Then ask: *Re-evaluate fresh* / *Go to
  `/spades:ship`*.

## Step 1 — Routing question

1. **AI** — runs verification autonomously: executes test commands,
   inspects the diff, checks each criterion, proposes the verdict.
2. **Human** — the AI builds the checklist and runs only the diff
   review rows; the human verifies the rest and reports back.
3. **Hybrid** — the AI takes the mechanical checks (suites, lints,
   automated criteria), the human takes manual or exploratory work.

Record `evaluation: ai | human | hybrid` in the Plan frontmatter and
append `- YYYY-MM-DD: Evaluation started — routing: <routing>.`

## Step 2 — Build and agree the verification plan

From the Scope's acceptance criteria and the Plan's Testing &
Verification section, build one row per criterion plus the
orthogonal quality checks (regressions, code quality, edge cases,
docs). Each row names a **verifier** and a concrete **method**:

```markdown
| # | Acceptance criterion / check  | Verifier | Method |
|---|-------------------------------|----------|--------|
| 1 | Embedding API <200ms p99      | AI       | `npm run bench:embedding` |
| 2 | Index updates within 5min     | Human    | Manual against staging |
| 3 | Zero dropped records on load  | AI       | `npm run test:load` |
| 4 | UI feels responsive           | Human    | Local browser session |
| Q | No regressions in core flow   | AI       | `npm test` |
| QR| Fresh-context diff review     | AI       | `review-diff` on `<base_commit>..HEAD` |
```

A row takes its method from the `PATTERNS.md § Verification` step
that covers it, and a criterion about behaviour a person would see
gets a row that drives the product, both as `docs/FRAMEWORK.md
§ Project Verification → Readers` sets out. A row § Readers makes a
Human row is one in every routing and makes an AI routing hybrid:
write `evaluation: hybrid` to the Plan frontmatter at this step. Where
that section is not filled, print the notice § Readers gives, once,
above the table.

After a rework, start from the last agreed plan. Its criterion and
quality rows carry over with their methods, so the two results compare;
add a row for anything the rework brought in.

### Diff review rows

A `deliverable_type: code` Plan always carries a **`QR`** row: the
bundled `review-diff` agent reviews the delivered diff in a context
that never saw the delivery. What the diff touches can add two more:

- **`QS` — security review**, when the diff touches authentication,
  authorisation, sessions, cryptography, secrets, permissions, or
  trust-boundary validation (the fast-track gate's criterion 7).
- **`QH` — human sign-off**, a Human row naming each changed path
  that `REVIEW.md § Human Sign-off` reserves for a person.

`QR` and `QS` are AI rows in every routing, because the fresh-context
reviewer is the check itself, and become Human rows while they hold a
diff-review finding the human decides. `QH` is a Human row in every
routing. A Human row among them makes an AI routing hybrid: write
`evaluation: hybrid` to the Plan frontmatter when the row becomes a
Human row, `QH` at Step 2 and a `QR` or `QS` row at Step 5.

The range under review ends at `HEAD` and starts where the latest
`QR` evidence among the Scope's Plans ended, or at the Scope's
`base_commit:` when there is none. A rework, or a later sibling Plan
on the same branch, therefore reviews only the commits since the last
review.

Propose the table, then ask to confirm it, per routing. In CLI mode, first
show the proposed table in the CLI review pane, from the file Step 3 names:

- **AI** — every verifier is AI. *Run this plan* / *Adjust first*
  (Adjust switches to hybrid and asks for the split).
- **Hybrid** — propose the split by what each criterion needs. *Run
  this plan* / *Adjust the split*. Adjust lists every row in
  multi-select questions — up to four rows a question and four
  questions a call, over as many pages as the rows need; the rows
  ticked across all pages go to Human, the rest to AI. Show the new
  split and ask again until the human runs it.
- **Human** — every verifier apart from `QR` and `QS` is Human; each
  method is written clearly enough to execute without guessing.
  *Looks good* / *Adjust*.

Append the agreed plan:

```markdown
- YYYY-MM-DD: Verification plan agreed:
    - C1: AI (`npm run bench:embedding`) — pending
    - C2: Human (manual against staging) — pending
    - Q : AI (`npm test`) — pending
    - QR: AI (`review-diff`, a21fef5..HEAD) — pending
```

## Step 3 — Present the locked plan

**CLI mode** — write the Step 2 table under the heading
`# Verification plan: <plan-id>` to
`.spades/.tmp/<plan_id_lower>-verification-plan.md`, show it in the CLI
review pane, and go on to Step 4's question.

**HTML mode — page 1.** Dispatch `worker-html-evaluation` per
`docs/FRAMEWORK.md § worker-html-*`:

- `open_path`: this step’s absolute evaluation `output_path` for initial
  presentation; `null` for refreshes per § Review-page ownership.
- `template_path`: `${CLAUDE_PLUGIN_ROOT}/skills/evaluate/template.html`
- `output_path`: `.spades/evaluations/<plan_id_lower>-<YYYY-MM-DD>-plan.html`
  (the worker creates the directory when missing)
- `frontmatter`:
  ```
  { mode: "plan",
    brand_label: "Verification Plan",
    heading_prefix: "Verification plan",
    page_title: "Verification",
    tagline: "Concrete verification steps to confirm this plan is
              done. Each row shows the check and who runs it.
              Verdicts fill in when the evaluation completes.",
    verdict: "PENDING", verdict_class: "pending",
    verdict_summary_html: "<p>Verification plan proposed — awaiting
              your approval at the prompt. The listed checks run
              next.</p>",
    pass_count: 0, partial_count: 0, fail_count: 0,
    plan_id, plan_title, scope_id, scope_title,
    project, evaluated, evaluator, plugin_version }
  ```
- `blocks`:
  - `objective-banner` — 0 or 1 item `{ id, title }` per
    `docs/FRAMEWORK.md § Objective banner`, resolved from the parent
    Scope's `strategy_link`; else `[]`.
  - `verification-rows` — one per agreed row. Fields: `step`,
    `criterion_ref` (`C1`, `Q1`), `verifier` (`AI` / `Human` /
    `Test` / `Lint` / `Manual`), `verifier_class` (lowercase),
    `method`, `verdict` (`PENDING`), `verdict_class` (`pending`),
    `notes` (empty).
  - `audit-events` — every Plan audit entry whose `desc` contains
    `Evaluation` or `Verification plan`, chronological. Fields:
    `date, desc`.

Required markers: `verification-rows`, `audit-events`. Then print:

```
○ Verification plan opened: .spades/evaluations/<plan-id>-<date>-plan.html
○ Approve, edit, or reject below — then I'll run the checks.
```

## Step 4 — Approve the verification plan

1. **Approve as proposed** *(Recommended)* → append
   `- YYYY-MM-DD: Verification plan APPROVED by human.` and continue.
2. **Edit specific rows** → free-form; update the agreed-plan entry
   in place, re-render page 1 in HTML mode, and return to this gate.
3. **Reject** → append `- YYYY-MM-DD: Verification plan rejected —
   evaluation abandoned.` and exit.

## Step 5 — Execute the rows

**AI rows (fresh run).** The rows test the delivery worktree's
committed `HEAD`, the revision Step 8 records. Before the first row,
check that `git status --porcelain` in that worktree lists nothing
outside the SPADES root's `.spades/`, which holds this run's records.
Any other staged, unstaged or untracked change is uncommitted work:
list it, ask the human per `docs/FRAMEWORK.md § Carry-Forward →
Existing uncommitted work` to commit it to the delivery branch or move
it out of the worktree, and run the rows once none remains.

Run each method or perform the inspection once, as
`docs/FRAMEWORK.md § Working Practice → How much to check` sets out for
an evaluation. Capture PASS / FAIL / PARTIAL, and note one line of
evidence — a cause for failures, a pointer (`tests/perf.ts:42`, an
output excerpt) for passes. Update the agreed-plan lines in place:

```markdown
    - C1: AI (`npm run bench:embedding`) — PASS (p99 = 187ms)
    - Q : AI (`npm test`) — PASS (143/143)
```

**Diff review rows.** Run `QR`, then `QS` when present, after the
other AI rows so the review sees the final delivered state. **Read
[`reference/diff-review.md`](reference/diff-review.md) and follow
it**: it dispatches the reviewer, confirms each Important finding
before the row can go PARTIAL, maps the result onto the row and
records the evidence. A row it leaves `pending` holds a finding the
human decides and joins the Human rows (§ Diff review rows).

Then:

- **Every row has a result** → Step 6.
- **A Human row is `pending`** → append the routing's line and exit
  with the Plan at `evaluating`:
  - `hybrid` — `- YYYY-MM-DD: AI verification phase complete.
    Awaiting human report on C2, C4, QR.`
  - `human` — `- YYYY-MM-DD: Verification plan written, awaiting
    human execution.`

The hand-off for a paused run:

```
✓ AI verification: 3/3 PASS
○ Awaiting human verification on:
    - C2: Index updates within 5min — Manual against staging
    - C4: UI feels responsive — Local browser session
    - QR: F2 `src/export.ts:12` header written twice — your decision: accept it or have it fixed

When you've finished those, re-run:
  /spades:evaluate P-rag-pipeline-lookup-3HyD

… and I'll collect your results, compile the report, and you pick
the verdict.
```

**Human rows (resume).** Show the AI verdicts already recorded
verbatim, then collect the result of every Human row still `pending`
through questions, in whichever shape suits the rows:

- **Checklist** *(preferred)* — multi-select questions listing the
  pending rows (id, criterion, method); the human ticks each row that
  passed. Each unticked row then gets a single-select question:
  *PARTIAL* / *FAIL* / *Not checked yet*.
- **Row by row** — one single-select question per row, naming its
  criterion and method, with *PASS* / *PARTIAL* / *FAIL* / *Not
  checked yet*. Suits a single row, or rows whose outcomes each need
  their own evidence.

A question holds up to four options and a call up to four questions,
so a longer list runs over several pages. Results the human has
already described — in a `/spades:loop` pause, say — become the
proposed answers, marked *(Recommended)*, for them to confirm. Every
result carries a one-line note, as an AI row's does: what was
observed for a PASS, the cause for a PARTIAL or FAIL. Take each note
from what the human has described or added under *Other*, and ask
for any still missing in one short follow-up covering those rows.

A pending `QR` or `QS` row is settled by the human's decision on
each of its findings, asked and recorded as
`reference/diff-review.md § 5` sets out.

Record each verdict and note in place. Rows answered *Not checked
yet* stay `pending`: print the hand-off for them and exit with the
Plan at `evaluating`; the next run asks only for those rows. Once
every Human row has a result, append `- YYYY-MM-DD: Human
verification complete.` and continue.

## Step 6 — Compile, derive, present

Derive the overall verdict from the rows: any FAIL → **FAIL**; all
PASS → **PASS**; otherwise **PARTIAL**. Draft the rationale the next
reader should take away, including what is still weak and what no row
could check.

```markdown
# Evaluation: P-rag-pipeline-lookup-3HyD

Routing: hybrid (AI verified C1, C3, Q; Human verified C2, C4)

| # | Criterion                    | Verifier | Verdict | Notes |
|---|------------------------------|----------|---------|-------|
| 1 | Embedding API <200ms p99     | AI       | PASS    | p99 = 187ms |
| 2 | Index updates within 5min    | Human    | PASS    | 1-3min observed |
| 4 | UI feels responsive          | Human    | PARTIAL | Slow on mobile <600px |
| Q | No regressions in core flow  | AI       | PASS    | 143/143 tests |

Overall: PARTIAL — C4 needs a follow-up.
```

**CLI mode** — write this report to
`.spades/.tmp/<plan_id_lower>-evaluation-report.md`, show it in the CLI
review pane, and go on to Step 7's question, which names the proposed
verdict.

**HTML mode — page 2.** Dispatch `worker-html-evaluation` again
with `output_path` ending `-report.html`, `open_path` selecting that
report for its initial presentation, `mode: "report"`,
`brand_label: "Evaluation Report"`, `heading_prefix: "Evaluation
report"`, `page_title: "Evaluation"`, `tagline: "Review the verification
results and proposed verdict. The confirmed verdict is recorded in
the Plan's audit trail."`, the derived `verdict` /
`verdict_class`, the rationale as `verdict_summary_html` (escaped,
in `<p>`), and `pass_count` / `partial_count` / `fail_count` from
the rows. `verification-rows` carry the recorded verdicts and notes;
`objective-banner` and `audit-events` resolve as for page 1. Then:

```
○ Evaluation report opened: .spades/evaluations/<plan-id>-<date>-report.html
○ Verdict (proposed): <PASS|PARTIAL|FAIL>. Confirm or override below.
```

## Step 7 — Confirm the verdict

1. **Confirm `<derived>`** — accept verdict and rationale.
2. **Override to <the two verdicts not derived>**.
3. **Edit rationale** — keep the verdict, capture new text.

An override or edit is applied, re-rendered (page 2, or the table),
and the question is asked again; the flow advances on Confirm.

## Step 8 — Write the verdict (fan-out)

One wave per `docs/FRAMEWORK.md § Sub-agent Dispatch (Fan-Out)`,
`subagent_type: general-purpose`:

| Sub-agent | Resource owned | Returns |
|---|---|---|
| `worker-file-plan-evaluate` | `.spades/plans/P-<…>.md` — PASS keeps `status: evaluating`; PARTIAL rolls back to `delivering` so `/spades:deliver` resumes; FAIL sets `rejected`. Appends `- YYYY-MM-DD: Evaluation — verdict: <PASS\|PARTIAL\|FAIL>. Evaluated revision: <sha>. Notes: <rationale>.`, where `<sha>` is the full commit of the delivery worktree's `HEAD` that Step 5 ran the rows against. | `{ status: ok }` |
| `worker-linear-evaluate` *(`backend: linear`)* | Linear — `record_evaluation(plan_id, verdict, notes)`: the report as a sub-issue comment and the matching workflow state. Carries the resolved worktree context per § Freshness. | `{ status: ok }` |

In HTML mode, re-dispatch `worker-html-plan` with `open_path: null` after
the file write. The evaluation report remains the active review page.
After the wave: all ok → record the dispatch mode; plan file failed
→ abort with the error; Linear failed → keep local files, surface,
offer a retry.

## After the verdict

Complete the mandatory leads handoff below before presenting any next-step
brief or returning a completed verdict to the caller.

```
✓ Plan evaluated: P-rag-pipeline-lookup-3HyD
✓ Verdict:        PASS
✓ Status:         evaluating (ready for /spades:ship)

Next:
  /spades:ship P-rag-pipeline-lookup-3HyD   — release the deliverable
```

```
⚠ Plan evaluated: P-rag-pipeline-lookup-3HyD
⚠ Verdict:        PARTIAL — criterion 4 needs work
⚠ Status:         delivering (returning to /spades:deliver)

Next:
  /spades:deliver P-rag-pipeline-lookup-3HyD   — apply the fixes
```

```
✗ Plan evaluated: P-rag-pipeline-lookup-3HyD
✗ Verdict:        FAIL — approach was wrong
✗ Status:         rejected

Next:
  /spades:plan S-add-ai-helper-bot   — re-plan with lessons learned
  /spades:scope S-add-ai-helper-bot  — re-scope if the problem was misunderstood
```

## Scope-level evaluation

For a Scope target, evaluate every Plan under it in turn. The
Scope's verdict is the floor of the Plan verdicts: any FAIL → FAIL;
any PARTIAL → PARTIAL; all PASS → PASS.

## Quick path

Reached for a `Q-…` target, or with `backend: linear` an issue
carrying the `spades:quick` label. The marker file is the whole
record; the check is against the PR.

1. **Read the marker** `.spades/quick/<Q-id>.md`: `pr_url`, `type`,
   `branch`, `delivery`, and the Gate Check.
2. **Find the PR** (a merge request on GitLab) from `pr_url` and read
   its state with `review_state` (`docs/FRAMEWORK.md § SCM Drivers`);
   with `scm: local-git` the shipment commit named in the marker's
   `Shipped` line stands in for it.
3. **Verify** — merged or open, CI green, description follows the
   `/spades:quick` template, and the marker records its
   fresh-context diff review with no open `important` finding.
4. **Re-walk the gate** against the actual diff.
5. **Verdict** — ask: **PASS** (merged, CI green,
   gate holds) / **PARTIAL** (a small fix is needed) / **FAIL** (the
   gate was violated; the work belongs in the full loop).
6. **On PARTIAL, route the follow-up** with a second
   question: **Add commits to the existing PR**
   (`add-commits`; push to the same branch and re-run) / **Open a
   new quick-path PR** (`new-quick-pr`; reference this Q-id in the
   new item's Why) / **Re-route through the full loop**
   (`full-loop`; `/spades:scope`). Print the exact next command.
7. **Append** `- YYYY-MM-DD: Evaluate — verdict: <verdict>.
   <rationale>.[ Follow-up: <route>.]`, and with `backend: linear`
   post the same line as a comment on the issue.

## Mandatory completion handoff

After each completed PASS, PARTIAL or FAIL, run the dedicated Leads worker,
verify its receipt and record its `Leads checked — source: evaluate;`
marker per `docs/FRAMEWORK.md § Leads handoff` (§ Result and verification,
§ Evaluation and publication). Supply all evaluation evidence, including
known warnings, the diff review's `pre-existing` findings, and earlier
captures with their observation keys.
