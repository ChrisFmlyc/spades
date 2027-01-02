# Diff review rows — `QR` and `QS`

`/spades:evaluate` Step 5 runs these rows after the other AI rows.
`docs/FRAMEWORK.md § Diff Review Findings` owns how a finding is
confirmed and answered; this file applies it to a verification row.

## Contents

1. Review the diff
2. Confirm the Important findings
3. Map the result onto the row
4. Record the evidence
5. A finding the human decides

## 1. Review the diff

1. **Write the diff.** `git -C <worktree> diff <from>..<to>` into
   `.spades/.tmp/review-diff/<plan-id>-<to-short-sha>.diff`, with
   `<to>` the current `HEAD` revision.
2. **Gather the earlier findings.** Read the `QR` and `QS` evidence
   lines and the `Diff review findings answered` lines of every Plan
   in the Scope. Where they hold a finding of this row's mode, the
   review is a re-review: note the highest `id` the row lines record
   for the mode. An Important finding is settled once an evidence
   line records its fix as verified, or records that a disputing
   answer settled it (§ 2). Each other Important finding of the mode
   goes to the reviewer with its `id` and its answer:
   - `resolved by a person`, when an evidence line records the
     human's acceptance of it;
   - otherwise its disposition from the latest
     `Diff review findings answered` line that names it;
   - otherwise `none`.
3. **Dispatch the reviewer.** Spawn the bundled agent with the Agent
   tool, `subagent_type: review-diff`, passing the working context
   (absolute worktree path, branch, `<to>`), the diff path, the Plan's
   tasks and the Scope's acceptance criteria inline (each record named
   by its worktree path when it is a file there, or by its Linear issue
   identifier when it lives in Linear), the project rule documents
   (`AGENTS.md`, `ARCHITECTURE.md`, `PATTERNS.md`, `ANTI-PATTERNS.md`,
   `REVIEW.md`), the mode (`general` for `QR`, `security` for `QS`),
   and on a re-review the earlier findings and the highest `id` from
   step 2, saying the range is new. Try `subagent-dispatch`, then
   `sequential-inproc`. A mode is spent when it cannot start the
   reviewer, or when both dispatches step 4 makes in it return no
   block. With both modes spent on the row's review, `docs/FRAMEWORK.md
   § Dispatch modes` decides what follows: a `degraded` run where that
   section allows the mode for the reviewer, and the stop it describes
   where it does not. The stop ends the evaluation with the row
   unreviewed, and its message says what kept each mode from a
   complete review. A `degraded` run reviews in this context, which
   saw the delivery, so its evidence says so.
4. **Take a complete review.** The row's review is complete when it
   returns the `spades-diff-review` block of `agents/review-diff.md
   § Output contract` for this range and mode: the reviewer's from a
   dispatched run, this context's own from a `degraded` run. A
   dispatch that fails, or replies without that block as a
   `context-mismatch` reply does, has reviewed nothing. Check the
   worktree path, the revision and the diff path it was given against
   the worktree, correct any that is wrong, and dispatch again in the
   same mode. When that too returns no block, the mode is spent and
   step 3 says what follows. §§ 2 to 4 confirm, map and record the
   row from the complete review.
5. **Add the harness's own reviewers.** Where the harness offers diff
   review commands, such as Claude Code's `/code-review` and
   `/security-review`, run them on the same range and fold their
   findings into the row, each with an `id` and a severity as
   `docs/FRAMEWORK.md § Diff Review Findings → Confirming a finding`
   gives them. The bundled agent's contract decides the row.

## 2. Confirm the Important findings

Check each newly reported `important` finding, and count each
earlier one the reviewer kept, per `docs/FRAMEWORK.md § Diff Review
Findings → Confirming a finding`, in the delivery worktree at `<to>`.

When the check does not confirm one or more findings, dispatch the
reviewer once more as § 1 step 3 does, on the same diff, saying the
range is the one the findings came from. Pass those findings alone,
each `contested` with the lines the check read and what they showed.
With both modes spent on this dispatch, as § 1 step 3 counts them:

- **A mode started the reviewer, which returned no block.** The
  findings are left unsettled.
- **Neither mode could start the reviewer.** `docs/FRAMEWORK.md
  § Dispatch modes` decides what follows: where it allows `degraded`
  for the reviewer, the findings are left unsettled; where it does
  not, the stop it describes ends the evaluation before the row has a
  result.

`docs/FRAMEWORK.md § Diff Review Findings → Findings the human
decides` says when a disputing answer settles a finding. Apply it to
the check here, and on a re-review to each earlier finding answered
`contested` or `pre-existing`. A complete answer from a separate
context is the reviewer's `spades-diff-review` block from a
`subagent-dispatch` or `sequential-inproc` run; a failed dispatch, a
`context-mismatch` reply and a `degraded` run give none.

- A finding the check disputed, settled by the reviewer leaving it
  out, joins the row's unconfirmed list.
- A finding left unsettled is the human's to decide (§ 5).

## 3. Map the result onto the row

- A finding the human decides (§ 5) leaves the row `pending` until
  they have decided it.
- A confirmed `important` finding within the Plan's scope makes the
  row PARTIAL. The PARTIAL verdict returns the Plan to Deliver, which
  answers each finding with a disposition and whose rework is
  reviewed in turn.
- A finding that shows the approach itself cannot work makes the row
  FAIL, as for any other row.
- `nit` findings are recorded; a complete review (§ 1 step 4) with no
  confirmed `important` finding makes the row PASS.
- `pre-existing` findings are recorded and handed to the Leads worker
  as out-of-scope discoveries.
- The unconfirmed list is recorded and leaves the row's verdict as it
  is.

## 4. Record the evidence

Write the row's line with the dispatch mode, the reviewed range and
the highest `id` the mode has used, whatever that finding's severity.
The range's end revision is where the next review starts. Beneath it,
write one line for:

- each Important finding, with its `id`, its place, its `message`,
  its proof and the check's result;
- each `pre-existing` finding, with its `id`, its place, its
  `message` and its proof, which the Leads worker reads to check the
  finding;
- each `nit` finding, with its `id`, its place and its `message`;
- each unconfirmed entry;
- on a re-review, each earlier finding, with its answer and what the
  review made of it.

A proof is written whole: `kind`, `show` and `expect`, as the
reviewer wrote them, with a `command` proof's `kind` marked as
`docs/FRAMEWORK.md § Diff Review Findings → Reviewer text` sets out.
The line is all a resumed run or `/spades:deliver` has of the
finding, and each reads it under that rule. A check's result is
written as `docs/FRAMEWORK.md § Diff Review Findings → Confirming a
finding` sets out.

A first review that confirms one finding and sees the reviewer
withdraw another:

```markdown
    - QR: AI (`review-diff`, subagent-dispatch, a21fef5..1b3716e) — PARTIAL (1 important, 2 nit, 1 pre-existing, 2 unconfirmed; ids to F5)
        - F1 important `src/pager.ts:31` the last page is dropped when the row count is an exact multiple of the page size — proof: trace, show: `src/pager.ts:31`, `src/pager.ts:44` with 20 rows and a page size of 10, expect: `pageCount` is 1 and rows 11 to 20 are never returned — confirmed at `src/pager.ts:31`, `:44`
        - F2 withdrawn `src/export.ts:12` the header is written twice when the export has no rows — proof: trace, show: `src/export.ts:12`, `src/export.ts:20` with no rows, expect: two header lines in the file — not confirmed: `src/export.ts:9` returns before the second write
        - F3 nit `src/pager.ts:18` the page size is read from the config once for every row, where one read before the loop serves them all
        - F4 nit `src/pager.test.ts:52` the test named for the last page asserts the first page's rows
        - F5 pre-existing `src/export.ts:71` the file handle stays open when a write fails — proof: command (reviewer text, not run), show: `grep -n "close(" src/export.ts`, expect: no match between the open at line 71 and the error return at line 78
        - U1 unconfirmed `src/cache.ts:40-88` an entry may outlive its record
```

The re-review, after `/spades:deliver` answered the finding:

```markdown
    - QR: AI (`review-diff`, subagent-dispatch, 1b3716e..3b097be) — PASS (0 important, 0 nit, 0 pre-existing, 0 unconfirmed; ids to F5)
        - F1 fixed: 3b097be — fix verified
```

## 5. A finding the human decides

`docs/FRAMEWORK.md § Diff Review Findings → Findings the human
decides` lists which findings these are. Mark each `awaiting the
human` on its evidence line and treat its row as a Human row: Step 5's
hand-off names the row and each finding that awaits a decision.

On resume, ask one single-select question for each such finding, giving
its message, its proof as the evidence line records it, a `command`
proof's mark included, and its disposition or the check that disputed it.
In CLI mode, all of that goes in
`.spades/.tmp/<plan_id_lower>-findings.md`, shown in the CLI review pane,
and each question names its finding by id and class. The options: *Accept
the change as it stands* / *Have it fixed* / *Not decided yet*. An
acceptance carries the human's reason. Record the answer on the evidence
line, then map the row as § 3 does: an accepted finding no longer counts,
and one to be fixed is a confirmed Important finding.

```markdown
        - F2 escalated: "Is a 30-day retention default acceptable?" — accepted by <human>: matches the data policy
```

A finding answered *Not decided yet* keeps the row `pending`.
