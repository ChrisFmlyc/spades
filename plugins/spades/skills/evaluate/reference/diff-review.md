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
2. **Dispatch the reviewer.** Spawn the bundled agent with the Agent
   tool, `subagent_type: review-diff`, passing the working context
   (absolute worktree path, branch, `<to>`), the diff path, the Plan's
   tasks and the Scope's acceptance criteria inline (each record named
   by its worktree path when it is a file there, or by its Linear issue
   identifier when it lives in Linear), the project rule documents
   (`AGENTS.md`, `ARCHITECTURE.md`, `PATTERNS.md`, `ANTI-PATTERNS.md`,
   `REVIEW.md`), the mode (`general` for `QR`,
   `security` for `QS`), and on a re-review the earlier Important
   findings of that mode, each with its `id` and its disposition from
   the Plan's latest `Diff review findings answered` line, or `none`
   when that line leaves it out. Try `subagent-dispatch`, then
   `sequential-inproc`. A `degraded` run reviews in this context,
   which saw the delivery, so its evidence says so.
3. **Add the harness's own reviewers.** Where the harness offers diff
   review commands, such as Claude Code's `/code-review` and
   `/security-review`, run them on the same range and fold their
   findings into the row. The bundled agent's contract decides the
   row, so one of their findings counts as Important once § 2
   confirms it from the lines it cites.

## 2. Confirm the Important findings

Check every `important` finding in the result, new or kept from an
earlier review, per `docs/FRAMEWORK.md § Diff Review Findings →
Confirming a finding`, in the delivery worktree at `<to>`. A finding
the check does not confirm moves to the row's unconfirmed list with
what the check showed.

## 3. Map the result onto the row

- A finding the human decides (§ 5) leaves the row `pending` until
  they have decided it.
- A confirmed `important` finding within the Plan's scope makes the
  row PARTIAL. The PARTIAL verdict returns the Plan to Deliver, which
  answers each finding with a disposition and whose rework is
  reviewed in turn.
- A finding that shows the approach itself cannot work makes the row
  FAIL, as for any other row.
- `nit` findings are recorded; with no confirmed `important` finding
  the row is PASS.
- `pre-existing` findings are recorded and handed to the Leads worker
  as out-of-scope discoveries.
- The unconfirmed list is recorded and leaves the row's verdict as it
  is.

## 4. Record the evidence

Write the row's line with the dispatch mode and the reviewed range;
its end revision is where the next review starts. Beneath it, write
one line for each Important finding with its proof's kind and the
check's result, one for each unconfirmed entry, and on a re-review one
for each earlier finding with its disposition and what the review
made of it.

A first review that confirms one finding:

```markdown
    - QR: AI (`review-diff`, subagent-dispatch, a21fef5..1b3716e) — PARTIAL (1 important, 2 nit, 1 pre-existing, 1 unconfirmed)
        - F1 important `src/pager.ts:31` last page dropped — proof: test, confirmed
        - U1 unconfirmed `src/cache.ts:40-88` an entry may outlive its record
```

The re-review, after `/spades:deliver` answered the finding:

```markdown
    - QR: AI (`review-diff`, subagent-dispatch, 1b3716e..3b097be) — PASS (0 important, 0 nit, 0 pre-existing, 0 unconfirmed)
        - F1 fixed: 3b097be — fix verified
```

## 5. A finding the human decides

A finding is the human's to decide when the re-review kept it and its
disposition was `escalated`, or `contested` with nothing cited
(`docs/FRAMEWORK.md § Diff Review Findings → Findings the human
decides`). Mark it `awaiting the human` on its evidence line and
treat its row as a Human row: Step 5's hand-off names the row and
each finding that awaits a decision.

On resume, ask one single-select question for each such finding,
giving its message, its proof and its disposition: *Accept the change
as it stands* / *Have it fixed* / *Not decided yet*. An acceptance
carries the human's reason. Record the answer on the evidence line,
then map the row as § 3 does: an accepted finding no longer counts,
and one to be fixed is a confirmed Important finding.

```markdown
        - F2 escalated: "Is a 30-day retention default acceptable?" — accepted by <human>: matches the data policy
```

A finding answered *Not decided yet* keeps the row `pending`.
