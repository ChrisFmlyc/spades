---
id: P-diff-review-proof-and-dispositions-j2Bl
id_suffix: j2Bl
scope: S-diff-review-findings-carry-proof
title: "Proof and dispositions for diff-review findings"
depends_on: []
status: delivering
delivery: ai
evaluation: undecided
deliverable_type: code
created: 2026-12-18
updated: 2026-12-18
---

# Proof and dispositions for diff-review findings

## Technical Approach

The reviewer's output contract in `agents/review-diff.md` gains three
additive parts: an `id` and a `proof` on every finding, and an
`unconfirmed` list for a suspected defect the reviewer can place or
prove only in part. What a coordinator does with that output is one
contract, a new `docs/FRAMEWORK.md § Diff review findings`: how it
confirms an Important finding's proof, that only a confirmed Important
finding sets a verdict, and the four dispositions that end one.
`/spades:evaluate`, `/spades:quick` and `/spades:deliver` point to it,
`§ The human gate` says when a finding makes the loop's sign-off a
human one, and the `REVIEW.md` template carries the same rules in a
consumer's words.

`skills/evaluate/SKILL.md` is at 474 of its 500 lines, so its diff
review procedure moves to `skills/evaluate/reference/diff-review.md`,
linked from `SKILL.md`, and the new steps are written there.

### The reviewer's output

```
"findings": [{
  "id": "F1",
  "severity": …, "class": …, "file": …, "line": …, "instances": […],
  "message": …, "fix": …,
  "proof": {
    "kind": "command" | "test" | "trace" | "record",
    "show": "The command, the test and its input, the lines to read in order, or the record line.",
    "expect": "What it shows while the defect is present."
  }
}],
"unconfirmed": [{
  "class": …, "suspicion": "What may be wrong.",
  "looked": ["path:line-range", …]
}]
```

A finding needs a place and a proof. A suspected defect that lacks
either goes in `unconfirmed` with where the reviewer looked, and
counts in the summary line. An intent gap is proved by `record`: the
line that names the missing deliverable. On a re-review a retained
finding keeps its `id`, and new ones continue the numbering.

### Which proofs the coordinator runs, and which it reads

Only Important findings are checked, since nits and pre-existing
findings never set a verdict. A proof is a report from a subagent that
read the diff, so the coordinator reads it before acting on it:

| `kind` | The coordinator |
|---|---|
| `trace`, `record` | Reads the cited lines in the worktree or the record. |
| `test` | Runs the named test with the project's own runner, when the test exists in the worktree. |
| `command` | Runs it only when it reads the worktree, changes nothing there or elsewhere, and needs no network or credential. Any other command is checked by reading the lines the finding cites. |

A proof that shows what the finding says confirms it. One that does
not moves the finding to the row's unconfirmed list with what the
coordinator saw.

### Dispositions

Each confirmed Important finding ends with one, written on its
evidence line under the `QR` or `QS` row and supplied to the
re-review:

| Disposition | Carries | The re-review |
|---|---|---|
| `fixed` | the commit | verifies the fix in the worktree |
| `contested` | evidence the reviewer can read: a file and line, or a record line | accepts it and withdraws the finding, or keeps the finding Important |
| `escalated` | the question for the human | leaves it for the human |
| `pre-existing` | its Lead | checks the defect exists without the change |

`/spades:deliver` writes them when it resumes a Plan after a PARTIAL
verdict. A finding that is `escalated`, or `contested` with nothing
cited, is the human's: its row stays `pending`, Evaluate's hand-off
line names the row, and the resume step asks the human to accept the
change as it stands or have it fixed. Under `/spades:loop` that
existing hand-off line derives Stage 5A, so the loop state table needs
no new marker.

## Risks & Assumptions

- **A proof is text from a subagent that read the diff.** The
  coordinator runs a `command` proof only under the conditions in the
  table above and otherwise reads. This matches `ARCHITECTURE.md
  § Security Requirements`; nothing remote is fetched or run.
- **No architecture change.** The Plan adds no dependency and no new
  pattern: reference files, bundled examples, bash lints and eval
  graders all exist, and `ARCHITECTURE.md`, `PATTERNS.md` and
  `ANTI-PATTERNS.md` are not edited.
- **Consumer `REVIEW.md` files written before this change.** Their
  "left out" rule for an unplaceable finding still holds for
  `findings`; the `unconfirmed` list is separate output. Their
  re-review rule keeps a contested finding Important until a person
  resolves it, which is stricter than the new default and still ends.
- **`plugins/spades/AGENTS.md § 5 Evaluate` says an Important finding
  makes the check PARTIAL.** It changes to a confirmed one, so
  `agents_version` bumps. The consumer block has no matching sentence;
  Task 2 compares the two and changes the block only if it restates
  the rule.
- **Moving the procedure out of `SKILL.md`.** Moved text is compared
  byte for byte, then each rewritten pointer and summary is re-read for
  a dropped condition, and the new reference file names no other
  reference file.
- **A real finding that is hard to demonstrate lands in
  `unconfirmed`.** The row's evidence lists it, so it stays visible.
- **Assumed:** the reviewer, which has only Read, Grep and Glob,
  writes a proof it cannot run. The coordinator's check is what makes
  it evidence.
- **Where the worked examples live.** Scope criterion 7 asks that the
  examples show a finding with proof and a disposition. They go in the
  two contract files the reviewer and the coordinator read, not in a
  new file under `examples/`: no skill would read a separate copy, and
  `PATTERNS.md` lists the `examples/` files by name, so a fourth would
  mean an architecture-document edit for a duplicate. The human can
  ask for the separate file at any point.
- **Eval cost.** Two full runs of the suite, about $3.20 each.

## Prior Learnings Considered

- *A byte-for-byte comparison proves moved text survived, and says nothing about a rewritten summary or about where pointers now lead* (`2026-12-18-byte-comparison-misses-conditions-and-pointers.md`) — Task 3 moves a procedure into a reference file and re-reads every rewritten line and pointer after the byte comparison.
  Match reason: tags matched [skills, reference-files]
- *The plugin eval harness loads no project instructions from a fixture, so evals test skills and agents on their own* (`2026-12-18-eval-harness-loads-no-fixture-instructions.md`) — Task 6 measures the reviewer agent directly through the existing planted-defect case and plans no case that depends on fixture rules.
  Match reason: tags matched [evals, testing]

## Tasks

### Task 1: Reviewer output carries proof and an unconfirmed list
- **Posture:** specify-first
- **Effort:** moderate
- **Depends on:** none
- **Description:** `agents/review-diff.md` asks for an `id` and a `proof` on every finding, returns `unconfirmed`, counts it in the summary line, and reads dispositions on a re-review.
- **Approach:** Rewrite § Output contract and § Re-review green-field. The rule that an unplaceable finding stays out becomes the rule that it goes in `unconfirmed`. § What you receive names the dispositions the earlier findings arrive with. Frontmatter `description` says findings carry proof.
- **Tests:** `lint-agents.sh`; the planted-defect eval case (Task 6).

### Task 2: One contract for confirming and answering findings
- **Posture:** specify-first
- **Effort:** moderate
- **Depends on:** Task 1
- **Description:** `docs/FRAMEWORK.md` gains § Diff review findings (confirming a proof, what sets a verdict, the dispositions, when the human decides). § The human gate says a finding that is escalated, or contested with nothing cited, makes the Evaluate sign-off a human one. `plugins/spades/AGENTS.md § 5 Evaluate` says a confirmed Important finding returns the work.
- **Approach:** The section points to `agents/review-diff.md § Output contract` for the finding's shape and owns the rest. Compare `AGENTS.md` with `skills/setup/reference/agents-md-block.md` and bring the block into line where it restates the rule.
- **Tests:** `grep` shows the disposition vocabulary defined in one file; `lint-context-budgets.sh` if the block changes.

### Task 3: Evaluate confirms proof before a row goes PARTIAL
- **Posture:** specify-first
- **Effort:** significant
- **Depends on:** Task 2
- **Description:** The diff review procedure moves to `skills/evaluate/reference/diff-review.md` and gains: confirm each Important finding, move one that fails to the unconfirmed list, write one evidence line per finding with its proof result and disposition, keep a row `pending` for a finding the human decides, and supply dispositions to the re-review. `SKILL.md` keeps the row definitions, a pointer at Step 5, the hand-off and the resume question.
- **Approach:** Move first, compare, then add. Evidence lines sit under the `QR` or `QS` line of the agreed verification plan. The resume step asks, per finding, *Accept the change as it stands* or *Have it fixed*.
- **Tests:** `lint-context-budgets.sh` (line count, reference linked); byte comparison of moved blocks; `skillspector` on `skills/evaluate/`.

### Task 4: Deliver, Quick and Loop follow the contract
- **Posture:** specify-first
- **Effort:** moderate
- **Depends on:** Task 3
- **Description:** `/spades:deliver` Step 4 answers each open Important finding with a disposition when it resumes after PARTIAL. `/spades:quick` confirms proofs before folding fixes in, and a finding it would contest or escalate sends the item to the full loop. `/spades:loop` Pause 1 and `reference/evaluate-signoff.md` name a finding the human decides beside Human rows.
- **Approach:** Each skill points to `docs/FRAMEWORK.md § Diff review findings`; none restates the vocabulary. The loop's rule lives in § The human gate.
- **Tests:** `lint-context-budgets.sh`; `scm-snippets.sh` unchanged at 52 passed; `skillspector` on the three skill directories.

### Task 5: The `REVIEW.md` template asks for proof and an answer
- **Posture:** specify-first
- **Effort:** brief
- **Depends on:** Task 1
- **Description:** In `skills/review-rules/SKILL.md`, Writing Findings gains the proof rule and the unconfirmed rule, and Re-review gains the rule that every Important finding gets one of the four answers. § The seven sections matches.
- **Approach:** Bullets in the template's own voice, for bots and people as well as the SPADES reviewer. `template.html` renders lists and needs no change.
- **Tests:** `lint-skill-frontmatter.sh`; `skillspector` on `skills/review-rules/`.

### Task 6: Worked examples and an eval grader
- **Posture:** specify-first
- **Effort:** moderate
- **Depends on:** Task 1, Task 3
- **Description:** The contract files carry the worked examples, where the agents that use them read them: `agents/review-diff.md § Output contract` shows a finding with its proof and an unconfirmed entry, and `skills/evaluate/reference/diff-review.md` shows the evidence lines with a disposition. The planted-defect eval case gains a grader that fails unless the important finding carries a `proof` and the reply an `unconfirmed` list.
- **Approach:** Run the suite on `main` before any agent edit, then on the branch at the end. `evals/README.md` lists the new grader's rule. `lint-agents.sh` and `lint-examples.sh` run unchanged.
- **Tests:** The new grader fails on `main` and passes on the branch; the three existing graders pass on both.

### Task 7: Release
- **Posture:** straight-through — mechanical steps `plugins/spades/AGENTS.md § Versioning` defines.
- **Effort:** brief
- **Depends on:** Tasks 1–6
- **Description:** Plugin 6.14.1 → 6.15.0 in four places; `evaluate`, `quick`, `review-rules`, `loop` and `deliver` bump minor; `agents_version` 3.7.0 → 3.7.1; `setup` bumps only if the block changed; CHANGELOG entry. `skillspector` on every edited skill for `main` and for the branch.
- **Approach:** `run-all.sh` in `node:22`. The PR description reports the scans, both eval runs, and that no SCM driver flow changes for `local-git`, `github` or `gitlab`.
- **Tests:** All lint checks pass; the release gate's four lines reported with old → new values.

## Delivery Sequence

1. Baseline eval run on `main` (Task 6's first half), before any edit.
2. Task 1.
3. Task 2, then Task 5 (Task 5 needs only Task 1 and can follow it directly).
4. Task 3.
5. Task 4.
6. Task 6: worked examples, grader, second eval run.
7. Task 7.

## Testing & Verification

| Scope criterion | Check |
|---|---|
| 1 — `proof` on each finding | Read `agents/review-diff.md § Output contract`; eval grader passes on the branch |
| 2 — `unconfirmed` list never sets a verdict | Read the agent contract and `docs/FRAMEWORK.md § Diff review findings` |
| 3 — Evaluate confirms before PARTIAL | Read `skills/evaluate/reference/diff-review.md` against the contract |
| 4 — four dispositions, recorded and passed on | `grep` for the vocabulary: defined once, pointed to from evaluate, deliver, quick |
| 5 — loop sign-off becomes human | Read `§ The human gate`, Pause 1 and `evaluate-signoff.md`; no second statement of the rule |
| 6 — Quick and the `REVIEW.md` template | Read `skills/quick/SKILL.md` step 3 and the template's two sections |
| 7 — lints and examples | `run-all.sh` in `node:22`; read the worked examples in the agent contract and the evaluate reference |
| 8 — skillspector | Static and LLM scans of each edited skill, `main` against branch |
| 9 — release gate | Four version places, per-skill bumps, `agents_version`, CHANGELOG |

Shipped means the PR is merged with every lint green and the eval
suite passing on the branch.

## Audit Trail

<!-- Appended by /spades:approve, /spades:deliver, /spades:evaluate,
     /spades:ship, /spades:close. -->

- 2026-12-18: Approved by AI (/spades:loop) — routing: ai. Notes: six checks clean; no architecture change. Scope criterion 7's worked examples go in the reviewer contract and the evaluate reference, not in a new file under `examples/` (Risks & Assumptions).
- 2026-12-18: Deliver phase started — routing: ai, branch: feat/diff-review-findings-carry-proof.
