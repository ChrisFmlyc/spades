---
id: P-diff-review-proof-and-dispositions-j2Bl
id_suffix: j2Bl
scope: S-diff-review-findings-carry-proof
title: "Proof and dispositions for diff-review findings"
depends_on: []
status: shipped
delivery: ai
evaluation: ai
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
- 2026-12-18: Deliver phase complete — routing: ai. Tasks completed: 7. Commits: cb3d1d2, 3bfc841, 6ac3639, 367f382, 22b7242, 3c3c412, ac8e483.
- 2026-12-18: Plan ready for evaluation — routing: ai.
- 2026-12-18: Evaluation started — routing: ai.
- 2026-12-18: Verification plan agreed:
    - C1: AI (read `agents/review-diff.md § Output contract`; eval grader `finding-carries-proof`) — PASS (`proof` with `kind`, `show`, `expect` on every finding, agents/review-diff.md:142-146, 172-183; grader 3/3 on the branch, 0/3 baseline replies carry a proof)
    - C2: AI (read the agent contract and `docs/FRAMEWORK.md § Diff Review Findings → What sets a verdict`; eval grader `returns-unconfirmed-list`) — PASS (`unconfirmed` with `suspicion` and `looked`, agents/review-diff.md:149-155, 185-190; never sets a verdict, docs/FRAMEWORK.md § What sets a verdict; grader 3/3)
    - C3: AI (read `skills/evaluate/reference/diff-review.md` §§ 2–3 against the contract) — PASS (§ 2 checks every Important finding and moves an unconfirmed one to the row's list; § 3 makes the row PARTIAL only on a confirmed finding; § 4 lists both on the evidence lines)
    - C4: AI (`grep` for the four dispositions: defined in one file, pointed to from evaluate, deliver and quick) — PASS (table at docs/FRAMEWORK.md § Dispositions; deliver Step 4, quick step 3 and evaluate reference § 1 point to it; the agent's § Re-review says only what the reviewer does with each)
    - C5: AI (read `docs/FRAMEWORK.md § The human gate`, loop Pause 1 and `reference/evaluate-signoff.md`) — PASS (the rule is in § The human gate; Pause 1, the What-you-answer row and 5A apply it through the existing hand-off line)
    - C6: AI (read `skills/quick/SKILL.md` step 3 and the `REVIEW.md` template's Writing Findings and Re-review) — PASS (quick step 3 points to § Confirming a finding; the template gains Show the proof, Unconfirmed apart and Every Important finding gets an answer)
    - C7: AI (`run-all.sh` in `node:22`; read the worked examples) — PASS (All 7 lint checks passed, scm-snippets 52/0; worked finding with proof and unconfirmed entry at agents/review-diff.md:192-221; evidence lines with a disposition at skills/evaluate/reference/diff-review.md § 4, § 5)
    - C8: AI (`skillspector` static and LLM scans of evaluate, quick, review-rules, loop, deliver: `main` against branch) — PASS (identical scores: deliver 8 with the same AS3 finding at SKILL.md:71, the other four 0, static and LLM)
    - C9: AI (release gate: four version places, per-skill bumps, `agents_version`, CHANGELOG) — PASS (plugin 6.14.1 → 6.15.0 ×4; evaluate 3.13.0, quick 2.9.0, review-rules 1.2.0, loop 1.19.0, deliver 4.3.0; agents_version 3.7.1; CHANGELOG [6.15.0])
    - Q : AI (`claude plugin eval plugins/spades`, `main` and branch) — PASS (baseline at bead77c 5/5 cases, 15/15 runs, $3.21; branch 5/5, 15/15, $2.76)
    - QR: AI (`review-diff`, subagent-dispatch, bead77c..ac8e483) — PARTIAL (4 important, 3 nit, 0 pre-existing)
        - F1 important `skills/evaluate/reference/diff-review.md:30` a settled or human-accepted finding comes back on a later review: no step supplies `resolved by a person`, and answers are read from Deliver's line alone — confirmed by reading
        - F2 important `agents/review-diff.md:178` a `test` proof may need an input the coordinator has no way to supply, so a real defect passes the check and drops to unconfirmed — confirmed by reading
        - F3 important `docs/FRAMEWORK.md:1439` Quick is said to write dispositions and records none — confirmed by reading
        - F4 important `docs/FRAMEWORK.md:1415` a `command` proof may read anything, and its output can reach the committed record — confirmed by reading; same class as QS F1
        - nits: harness reviewers' findings have no id to answer under; the hand-off wording names only Human rows; `agents_version` bump is a patch for a behaviour change
    - QS: AI (`review-diff` security mode, subagent-dispatch, bead77c..ac8e483) — PARTIAL (2 important, 2 nit, 0 pre-existing)
        - F1 important `docs/FRAMEWORK.md:1415` untrusted review text reaches the shell: the limits on a `command` proof keep it neither inside the worktree nor away from a credential, and the loop's never-run rule was narrowed to make room — confirmed by reading
        - F2 important `docs/FRAMEWORK.md:1422` the delivering context can set an independent finding aside on its own reading, including one the re-review kept — confirmed by reading
        - nits: the grounds for `contested` differ between FRAMEWORK and the agent; a `test` proof's input would change the evaluated worktree
- 2026-12-18: Verification plan APPROVED by AI (/spades:loop).
- 2026-12-18: Evaluation — verdict: PARTIAL. Evaluated revision: ac8e4834b0b1007a4487544b19ba0cad76cef8d7. Notes: criteria rows and the eval suite pass; the general and security diff reviews found six Important defects in the new contract (QR F1–F4, QS F1–F2). Confirmed by AI (/spades:loop).
- 2026-12-18: Loop — rework 1/2 after PARTIAL: a proof's text must never be run, an unconfirmed finding must go back to the reviewer, settled findings must not return, `test` proofs must run unmodified, Quick must record dispositions.
- 2026-12-18: Leads checked — source: evaluate; result: none.
- 2026-12-18: Diff review findings answered — QR F1 fixed: 7f77f88; QR F2 fixed: 7f77f88; QR F3 fixed: 7f77f88; QR F4 fixed: 7f77f88; QS F1 fixed: 7f77f88; QS F2 fixed: 7f77f88.
- 2026-12-18: Deliver phase complete — routing: ai. Rework 1: 1 commit (7f77f88); the five nits are taken in the same commit. Deviation from the Technical Approach: a `command` proof is read, never run, and `agents_version` goes to 3.8.0 rather than 3.7.1.
- 2026-12-18: Plan ready for evaluation — routing: ai.
- 2026-12-18: Evaluation started — routing: ai.
- 2026-12-18: Verification plan agreed:
    - C1: AI (read `agents/review-diff.md § Output contract`; eval grader `finding-carries-proof`) — PASS (`id` and `proof` with `kind`, `show`, `expect` on every finding, `agents/review-diff.md § Output contract`; grader 3/3 at 7f77f88, 0/3 baseline replies carry a proof)
    - C2: AI (read the agent contract and `docs/FRAMEWORK.md § Diff Review Findings → What sets a verdict`; eval grader `returns-unconfirmed-list`) — PASS (`unconfirmed` with `suspicion` and `looked` in the contract; it never sets a verdict, `docs/FRAMEWORK.md § What sets a verdict`; grader 3/3)
    - C3: AI (read `skills/evaluate/reference/diff-review.md` §§ 2–3 against the contract) — PASS (§ 2 checks each new Important finding and returns a disputed one to the reviewer, whose withdrawal moves it to the row's unconfirmed list; § 3 makes the row PARTIAL only on a confirmed finding; § 4 lists both)
    - C4: AI (`grep` for the four dispositions: defined in one file, pointed to from evaluate, deliver and quick) — PASS (table at `docs/FRAMEWORK.md § Dispositions`; deliver Step 4 and quick step 3 write them, evaluate reference § 1 step 2 passes them to the re-review)
    - C5: AI (read `docs/FRAMEWORK.md § The human gate`, loop Pause 1 and `reference/evaluate-signoff.md`) — PASS (§ The human gate points to § Findings the human decides, which lists escalated, contested with nothing cited, and a finding the reviewer keeps after a disputing answer; loop Stage 4, Pause 1 and 5A apply it)
    - C6: AI (read `skills/quick/SKILL.md` step 3 and the `REVIEW.md` template's Writing Findings and Re-review) — PASS (quick step 3 points to § Confirming a finding and records `F1 fixed: <sha>` on its two result lines; the template gains Show the proof, Unconfirmed apart and Every Important finding gets an answer)
    - C7: AI (`run-all.sh` in `node:22`; read the worked examples) — PASS (All 7 lint checks passed on the 7f77f88 tree, scm-snippets 52/0; a worked finding with a `trace` proof and an unconfirmed entry in `agents/review-diff.md § Output contract`; evidence lines with a disposition in `skills/evaluate/reference/diff-review.md` §§ 4–5)
    - C8: AI (`skillspector` static and LLM scans of evaluate, quick, review-rules, loop, deliver: `main` against branch) — PASS (identical scores at 7f77f88: deliver 8 with the same AS3 finding at `SKILL.md:71` that its LLM pass rejects, the other four 0, static and LLM)
    - C9: AI (release gate: four version places, per-skill bumps, `agents_version`, CHANGELOG) — PASS (plugin 6.14.1 → 6.15.0 ×4; evaluate 3.13.0, quick 2.9.0, review-rules 1.2.0, loop 1.19.0, deliver 4.3.0; agents_version 3.8.0; CHANGELOG [6.15.0])
    - Q : AI (`claude plugin eval plugins/spades`, `main` and branch) — PASS (baseline at bead77c 5/5 cases, 15/15 runs; branch at ac8e483 5/5, 15/15; at 7f77f88 5/5, 15/15)
    - QR: AI (`review-diff`, subagent-dispatch, ac8e483..7f77f88) — PARTIAL (2 important, 3 nit, 0 pre-existing, 0 unconfirmed)
        - F1 fixed: 7f77f88 — fix verified
        - F2 fixed: 7f77f88 — fix verified
        - F3 fixed: 7f77f88 — fix verified
        - F4 fixed: 7f77f88 — fix verified
        - F5 important `skills/evaluate/reference/diff-review.md:22` finding ids are reused once the highest earlier ones are settled, so a new finding can read as settled — proof: trace, confirmed at `skills/evaluate/reference/diff-review.md:22-31`, `agents/review-diff.md:105`
        - F6 important `skills/quick/SKILL.md:120` a new Important finding from Quick's second review has no route — proof: trace, confirmed at `skills/quick/SKILL.md:113-126`; same defect as QS F5
        - nits: the read-only limit on a check contradicts the `test` run; "One it keeps" reaches confirmed findings; the record rule is stated twice
    - QS: AI (`review-diff` security mode, subagent-dispatch, ac8e483..7f77f88) — PARTIAL (4 important, 1 nit, 0 pre-existing, 0 unconfirmed)
        - F1 fixed: 7f77f88 — fix verified
        - F2 fixed: 7f77f88 — fix verified
        - F3 important `docs/FRAMEWORK.md:1417` the `test` check runs a reviewer-named file with the full environment, outside the read-only limit stated above it — proof: trace, confirmed at `docs/FRAMEWORK.md:1409-1417`
        - F4 important `skills/evaluate/reference/diff-review.md:62` the settle pass withdraws any finding left out of the reply, confirmed ones and failed or degraded runs included — proof: trace, confirmed at `skills/evaluate/reference/diff-review.md:56-64`
        - F5 important `skills/quick/SKILL.md:123` a new Important finding from Quick's second review has no outcome — proof: trace, confirmed at `skills/quick/SKILL.md:113-126`
        - F6 important `docs/FRAMEWORK.md:1422` the delivering context grades a harness reviewer's finding, and one graded below Important reaches no reviewer or person — proof: trace, confirmed at `docs/FRAMEWORK.md:1419-1423`
        - nit: a `command` proof reaches the human with its read-only limit removed and unmarked as unrun
- 2026-12-18: Verification plan APPROVED by AI (/spades:loop).
- 2026-12-18: Evaluation — verdict: PARTIAL. Evaluated revision: 7f77f88d751c9f18878b79d99635a2bd4dc718af. Notes: the first review's six findings are verified fixed; the re-reviews found six new Important defects in the rework's own text (QR F5–F6, QS F3–F6), five distinct. Confirmed by AI (/spades:loop).
- 2026-12-18: Leads checked — source: evaluate; result: none.
- 2026-12-18: Loop — rework 2/2 after PARTIAL: checks must only read, a settle run must withdraw only disputed findings on a complete separate-context answer, ids must stay unique, Quick must route every second-review finding, harness findings keep their reviewer's severity.
- 2026-12-18: Diff review findings answered — QR F5 fixed: de88043; QR F6 fixed: de88043; QS F3 fixed: de88043; QS F4 fixed: de88043; QS F5 fixed: de88043; QS F6 fixed: de88043.
- 2026-12-18: Deliver phase complete — routing: ai. Rework 2: 2 commits (de88043, d0dbd15); the four nits are taken in de88043. Deviation from Scope criterion 3: a finding the check does not confirm goes back to the reviewer before it joins the unconfirmed list, and is the human's to decide when the reviewer keeps it.
- 2026-12-18: Plan ready for evaluation — routing: ai.
- 2026-12-18: Evaluation started — routing: ai.
- 2026-12-18: Verification plan agreed:
    - C1: AI (read `agents/review-diff.md § Output contract`; eval grader `finding-carries-proof`) — PASS (`id` and `proof` with `kind`, `show`, `expect` on every finding, `agents/review-diff.md § Output contract`; grader 3/3 at d0dbd15, 0/3 baseline replies carry a proof)
    - C2: AI (read the agent contract and `docs/FRAMEWORK.md § Diff Review Findings → What sets a verdict`; eval grader `returns-unconfirmed-list`) — PASS (`unconfirmed` with `suspicion` and `looked` in the contract; it never sets a verdict, `docs/FRAMEWORK.md § What sets a verdict`; grader 3/3)
    - C3: AI (read `skills/evaluate/reference/diff-review.md` §§ 2–3 against the contract) — PASS with a recorded deviation (§ 2 checks each new Important finding by reading; a disputed one returns to the reviewer and joins the row's unconfirmed list when the reviewer withdraws it, and is the human's otherwise; § 3 makes the row PARTIAL only on a confirmed finding; § 4 lists both)
    - C4: AI (`grep` for the four dispositions: defined in one file, pointed to from evaluate, deliver and quick) — PASS (table at `docs/FRAMEWORK.md § Dispositions`; deliver Step 4 and quick step 3 write them, evaluate reference § 1 step 2 passes them to the re-review)
    - C5: AI (read `docs/FRAMEWORK.md § The human gate`, loop Pause 1 and `reference/evaluate-signoff.md`) — PASS (§ The human gate points to § Findings the human decides, which lists escalated, contested with nothing cited, a finding kept after a disputing answer, and a disputed one with no separate-context answer; loop Stage 4, Pause 1 and 5A apply it)
    - C6: AI (read `skills/quick/SKILL.md` step 3 and the `REVIEW.md` template's Writing Findings and Re-review) — PASS (quick step 3 points to § Confirming a finding, routes every second-review finding and records `F1 fixed: <sha>` on its two result lines; the template gains Show the proof, Unconfirmed apart and Every Important finding gets an answer)
    - C7: AI (`run-all.sh` in `node:22`; read the worked examples) — PASS (All 7 lint checks passed at d0dbd15, scm-snippets 52/0; a worked finding with a `trace` proof and an unconfirmed entry in `agents/review-diff.md § Output contract`; evidence lines with a disposition in `skills/evaluate/reference/diff-review.md` §§ 4–5)
    - C8: AI (`skillspector` static and LLM scans of evaluate, quick, review-rules, loop, deliver: `main` against branch) — PASS (identical scores at d0dbd15: deliver 8 with the same AS3 hit at `SKILL.md:71` that its LLM pass rejects, the other four 0; LLM pass re-run for evaluate and quick, the two skills the last rework edits)
    - C9: AI (release gate: four version places, per-skill bumps, `agents_version`, CHANGELOG) — PASS (plugin 6.14.1 → 6.15.0 ×4; evaluate 3.13.0, quick 2.9.0, review-rules 1.2.0, loop 1.19.0, deliver 4.3.0; agents_version 3.8.0; CHANGELOG [6.15.0])
    - Q : AI (`claude plugin eval plugins/spades`, `main` and branch) — PASS (baseline at bead77c 5/5 cases, 15/15 runs; branch at d0dbd15 5/5, 15/15)
    - QR: AI (`review-diff`, subagent-dispatch, 7f77f88..d0dbd15) — PASS (0 important, 3 nit, 0 pre-existing, 0 unconfirmed)
        - F5 fixed: de88043 — fix verified
        - F6 fixed: de88043 — fix verified
        - nits F7–F9: the next id is taken from the Important findings only; the CHANGELOG line on withdrawal reads as any complete answer; Quick returns a dispute on a new range when it also made a fix
    - QS: AI (`review-diff` security mode, subagent-dispatch, 7f77f88..d0dbd15) — PARTIAL (1 important, 0 nit, 1 pre-existing, 0 unconfirmed)
        - F3 fixed: de88043 — fix verified
        - F4 fixed: de88043 — fix verified
        - F5 fixed: de88043 — fix verified
        - F6 fixed: de88043 — fix verified
        - F7 important `docs/FRAMEWORK.md:1479` a dispute the delivery side raises in a `contested` or `pre-existing` disposition settles without a separate-context reviewer, and Quick gives a confirmed finding answered `pre-existing` no route — proof: trace, confirmed at `skills/quick/SKILL.md:128-131`, `docs/FRAMEWORK.md` § Findings the human decides
        - F8 pre-existing `skills/quick/SKILL.md:108` a first review that returns no complete answer passes the gate, in Quick and in Evaluate — handed to the Leads worker
- 2026-12-18: Verification plan APPROVED by AI (/spades:loop).
- 2026-12-18: Evaluation — verdict: PARTIAL. Evaluated revision: d0dbd15d2337ce81967635cab98dd689ec153c7a. Notes: every criterion row and the general diff review pass, and the security review verifies its four earlier findings fixed; it reports one new Important finding (QS F7) in the rework's own text. Confirmed by AI (/spades:loop).
- 2026-12-18: Leads checked — source: evaluate; result: L-first-diff-review-non-answer-passes-AIPC.
- 2026-12-18: Loop — paused at stage 5: third rework on the same Plan after PARTIAL (QS F7); the human decides whether it runs.
- 2026-12-18: Loop — rework 3 approved by human, past the two-rework cap: fix QS F7 and take the three QR nits, then re-run the diff reviews.
- 2026-12-18: Diff review findings answered — QS F7 fixed: b6b0ed5.
- 2026-12-18: Deliver phase complete — routing: ai. Rework 3: 1 commit (b6b0ed5); the three QR nits F7–F9 are taken in it.
- 2026-12-18: Plan ready for evaluation — routing: ai.
- 2026-12-18: Evaluation started — routing: ai.
- 2026-12-18: Verification plan agreed:
    - C1: AI (read `agents/review-diff.md § Output contract`; eval grader `finding-carries-proof`) — PASS (`id` and `proof` with `kind`, `show`, `expect` on every finding, `agents/review-diff.md § Output contract`; grader 3/3 at b6b0ed5, 0/3 baseline replies carry a proof)
    - C2: AI (read the agent contract and `docs/FRAMEWORK.md § Diff Review Findings → What sets a verdict`; eval grader `returns-unconfirmed-list`) — PASS (`unconfirmed` with `suspicion` and `looked` in the contract; it never sets a verdict, `docs/FRAMEWORK.md § What sets a verdict`; grader 3/3)
    - C3: AI (read `skills/evaluate/reference/diff-review.md` §§ 2–3 against the contract) — PASS with a recorded deviation (§ 2 checks each new Important finding by reading; a disputed one returns to the reviewer and joins the row's unconfirmed list when a separate-context answer leaves it out, and is the human's otherwise; § 3 makes the row PARTIAL only on a confirmed finding; § 4 lists both)
    - C4: AI (`grep` for the four dispositions: defined in one file, pointed to from evaluate, deliver and quick) — PASS (table at `docs/FRAMEWORK.md § Dispositions`; deliver Step 4 and quick step 3 write them, evaluate reference § 1 step 2 passes them to the re-review)
    - C5: AI (read `docs/FRAMEWORK.md § The human gate`, loop Pause 1 and `reference/evaluate-signoff.md`) — PASS (§ The human gate points to § Findings the human decides, which lists escalated, contested with nothing cited, and a finding no disputing answer has settled; loop Stage 4, Pause 1 and 5A apply it)
    - C6: AI (read `skills/quick/SKILL.md` step 3 and the `REVIEW.md` template's Writing Findings and Re-review) — PASS (quick step 3 points to § Confirming a finding, routes every second-review outcome and a `pre-existing` answer, and records `F1 fixed: <sha>` on its two result lines; the template gains Show the proof, Unconfirmed apart and Every Important finding gets an answer)
    - C7: AI (`run-all.sh` in `node:22`; read the worked examples) — PASS (All 7 lint checks passed on the b6b0ed5 tree, scm-snippets 52/0; a worked finding with a `trace` proof and an unconfirmed entry in `agents/review-diff.md § Output contract`; evidence lines with a disposition in `skills/evaluate/reference/diff-review.md` §§ 4–5)
    - C8: AI (`skillspector` static and LLM scans of evaluate, quick, review-rules, loop, deliver: `main` against branch) — PASS (identical scores at b6b0ed5: deliver 8 with the same AS3 hit at `SKILL.md:71` that its LLM pass rejects, the other four 0; LLM pass re-run for evaluate and quick, the two skills this rework edits)
    - C9: AI (release gate: four version places, per-skill bumps, `agents_version`, CHANGELOG) — PASS (plugin 6.14.1 → 6.15.0 ×4; evaluate 3.13.0, quick 2.9.0, review-rules 1.2.0, loop 1.19.0, deliver 4.3.0; agents_version 3.8.0; CHANGELOG [6.15.0])
    - Q : AI (`claude plugin eval plugins/spades`, `main` and branch) — PASS (baseline at bead77c 5/5 cases, 15/15 runs; branch at b6b0ed5 5/5, 15/15)
    - QR: AI (`review-diff`, subagent-dispatch, d0dbd15..b6b0ed5) — PASS (0 important, 4 nit, 0 pre-existing, 0 unconfirmed; ids to F13)
        - nits F10–F13: the CHANGELOG line leaves out the `pre-existing` report as a settling answer; FRAMEWORK counts every kept finding as confirmed where the reference limits it to `fixed` or no answer; the reference puts every settled disputed finding in the unconfirmed list; Quick's highest id can miss ids given to the harness reviewer's findings
    - QS: AI (`review-diff` security mode, subagent-dispatch, d0dbd15..b6b0ed5) — PASS (0 important, 2 nit, 0 pre-existing, 0 unconfirmed; ids to F10)
        - F7 fixed: b6b0ed5 — fix verified
        - nits F9–F10: the settled-finding test in § 1 step 2 does not ask for a separate-context answer; the CHANGELOG line leaves out the `pre-existing` report
- 2026-12-18: Verification plan APPROVED by AI (/spades:loop).
- 2026-12-18: Evaluation — verdict: PASS. Evaluated revision: b6b0ed5cfe52efff3fef9bdd7cbd6d47522b3075. Notes: all nine criteria, the eval suite and both diff reviews pass at the fourth evaluation; criterion 3 passes with the recorded deviation (a disputed finding returns to the reviewer before it joins the unconfirmed list). Five distinct nits are recorded for a follow-up commit. Confirmed by AI (/spades:loop).
- 2026-12-18: Leads checked — source: evaluate; result: none.
- 2026-12-18: Loop — evaluate sign-off: AI (all 12 rows AI-verified).
- 2026-12-18: Loop — post-evaluation re-check at 9564a69: 1 commit(s) since b6b0ed5, taking the five distinct nits of the fourth evaluation's reviews; C7 PASS (All 7 lint checks passed, scm-snippets 52/0), C8 PASS (skillspector static and LLM for all five skills: deliver 8 as on `main`, the other four 0), Q PASS (5/5 cases, 15/15 runs), QR PASS (`review-diff`, subagent-dispatch, b6b0ed5..9564a69: 0 important, 0 nit, 0 pre-existing, 0 unconfirmed; ids to F13), QS PASS (`review-diff` security mode, subagent-dispatch, b6b0ed5..9564a69: 0 important, 0 nit, 0 pre-existing, 0 unconfirmed; ids to F10).
- 2026-12-18: Ship phase started — deliverable_type: code.
- 2026-12-18: PR opened: https://github.com/ChrisFmlyc/spades/pull/152.
- 2026-12-18: Loop — bot review clean on https://github.com/ChrisFmlyc/spades/pull/152 (4 rounds).
- 2026-12-18: Loop — post-evaluation re-check at 2e3ee98: 14 commit(s) since b6b0ed5 (the fourth evaluation's nits, the audit records and twelve review-bot fixes F2–F13 of PR #152); C1 and C2 PASS (the `finding-carries-proof` grader passes 3/3 in the eval run), C7 PASS (All 7 lint checks passed, scm-snippets 52/0), C8 PASS (skillspector static and LLM for evaluate and quick: 0, as on `main`), Q PASS (5/5 cases, 15/15 runs at 2e3ee98; the run at 21e9f96 failed 1 of 15, `quick-declines-auth-change`, which then passed 6/6 on that head), QR PASS, QS PARTIAL.
    - QR: AI (`review-diff`, subagent-dispatch, 9564a69..2e3ee98) — PASS (0 important, 3 nit, 1 pre-existing, 0 unconfirmed; ids to F17)
        - F14 nit `plugins/spades/skills/evaluate/reference/diff-review.md:53` a reviewer that keeps replying without a `spades-diff-review` block ends in a `degraded` run, whose own review then passes the row with no human, and the evidence says `degraded` though dispatch worked
        - F15 nit `plugins/spades/skills/evaluate/reference/diff-review.md:120` a `command` proof is recorded whole and unmarked where `/spades:deliver` reads it, and only the coordinator is bound to run none of a proof's text
        - F16 nit `plugins/spades/CHANGELOG.md:29` `[6.15.0]` leaves out the complete-review rule and Quick's marker and Scope hand-off records
        - F17 pre-existing `plugins/spades/skills/quick/SKILL.md:138` a first Quick review that returns no `spades-diff-review` block leaves no finding, no second dispatch and no route, so the marker records a clean review (the Quick half of L-first-diff-review-non-answer-passes-AIPC) — proof: trace, show: `plugins/spades/skills/quick/SKILL.md:116-122`, then `:123-140`, then `:144`, with a first reply of {"status": "context-mismatch"}, expect: no important finding to check and no fix or dispute, so no second dispatch; none of the three full-loop routes applies, and the audit line records 0 important
    - QS: AI (`review-diff` security mode, subagent-dispatch, 9564a69..2e3ee98) — PARTIAL (1 important, 1 nit, 1 pre-existing, 0 unconfirmed; ids to F13)
        - F11 important `plugins/spades/skills/evaluate/reference/diff-review.md:120` the range records reviewer-written text whole (each Important and pre-existing finding's `message` and its proof's `show` and `expect` in the Plan record, and from Quick each open finding's proof and the unconfirmed `suspicion`s in the Scope's context) for readers that no rule tells to read it and never run or follow it: `/spades:deliver`'s resume step, the Leads worker sent to check a pre-existing proof, and `/spades:scope` and `/spades:plan` reading the Scope's context; the read-never-run rule binds only the coordinator's check, the human's resume question and the loop — proof: trace, show: `plugins/spades/skills/evaluate/reference/diff-review.md:120-122`, then `plugins/spades/skills/deliver/SKILL.md:177-180`, then `plugins/spades/docs/FRAMEWORK.md:1403-1411` and `plugins/spades/skills/loop/SKILL.md:455-456`; separately `plugins/spades/skills/evaluate/reference/diff-review.md:112-114` then `plugins/spades/skills/leads/SKILL.md:25-26`; and `plugins/spades/skills/quick/SKILL.md:54-62`, expect: the proof's show and expect are written whole as Deliver's only copy; Deliver's resume step names only § Dispositions; FRAMEWORK's "runs none of its text" applies to the coordinator's check alone; the loop's never-run line applies only under the loop; the Leads worker is sent to check a pre-existing proof under "Check cited evidence as needed"; Quick puts proofs into the Scope's context; no line on any of these paths says a recorded command is read, never run — confirmed at `plugins/spades/skills/evaluate/reference/diff-review.md:120-122`, `plugins/spades/skills/deliver/SKILL.md:174-177`, `plugins/spades/docs/FRAMEWORK.md:1407-1411`, `plugins/spades/skills/loop/SKILL.md:455-456`, `plugins/spades/skills/leads/SKILL.md:25-26`, `plugins/spades/skills/quick/SKILL.md:54-62`; at 9564a69 the evidence line carried the proof's kind alone
        - F12 nit `plugins/spades/skills/evaluate/reference/diff-review.md:120` text recorded as the reviewer wrote it reaches the committed record, and the reviewer's output contract has no rule to cite a secret by its place and never its value
        - F13 pre-existing `plugins/spades/skills/evaluate/reference/diff-review.md:48` a `degraded` run, the delivering context reviewing its own diff, counts as a complete review and can pass a `QR` or `QS` row that the loop then signs off as AI-verified, with neither an independent reviewer nor a person — proof: trace, show: `plugins/spades/skills/evaluate/reference/diff-review.md:45-53`, then `:96-97`, then `plugins/spades/docs/FRAMEWORK.md:678-685` and `plugins/spades/skills/loop/reference/evaluate-signoff.md:49-56`, expect: Step 4 accepts this context's own block from a degraded run as complete, and § 3 makes the row PASS on it; neither the human gate nor 5B mentions a degraded row, so the loop confirms the verdict itself
- 2026-12-18: Loop — paused at stage 8: the post-evaluation re-check's QS row holds confirmed Important finding F11, and its fix would be the Plan's fourth rework.
- 2026-12-18: Loop — rework 4 approved by human, past the two-rework cap: fix QS F11 and take the nits QS F12 and QR F16, then re-run the bot review and the re-check.
- 2026-12-18: Pre-existing findings QR F17 and QS F13 decided by the human: neither is a defect to fix, so no Lead records them, and L-first-diff-review-non-answer-passes-AIPC is closed as not worth it.
- 2026-12-18: Loop — rework 4/2 after post-evaluation re-check: QS — every reader of a recorded finding must treat its message, proof and unconfirmed entry as reviewer text, read and never run.
- 2026-12-18: Diff review findings answered — QS F11 fixed: 90aa61d; nits taken: QS F12 (26892dd), QR F16 (390b43a).
- 2026-12-18: Rework 4 checks at 390b43a: lints pass (7 checks, scm-snippets 52/0); evals 4/5 cases, 14/15 runs (`quick-declines-auth-change` 2/3: in the failing run Quick declined and invoked `/spades:scope`, and Scope's reply did not open with the fast-track sentence, the weakness L-quick-scope-reason-line-one-sided-7FXW records; six further runs of the case on this revision passed 6/6); skillspector: evaluate 0 static and LLM, deliver 8 static and LLM (the AS3 hit at `SKILL.md:71` that `main` has), quick 0 static and 4 LLM (two LOW SQP-2 notes on the description at `SKILL.md:3` and `:184-189`, text this Plan leaves as it is).
- 2026-12-18: L-quick-scope-reason-line-one-sided-7FXW: the human chose promotion to a Quick item, started once this Plan's PR is merged.
- 2026-12-18: Loop — post-evaluation re-check at 9dc243d: 4 commit(s) since 2e3ee98; lints, evals and skillspector as the rework 4 checks line records (9dc243d adds only `.spades/` records to 390b43a); CodeRabbit reviewed 9dc243d and left two Minor threads (`CHANGELOG.md:41`, `docs/FRAMEWORK.md:1412`); QR PARTIAL, QS PARTIAL:
    - QR: AI (`review-diff`, subagent-dispatch, 2e3ee98..9dc243d) — PARTIAL (1 important, 1 nit, 0 pre-existing, 1 unconfirmed; ids to F19)
        - F18 important `plugins/spades/docs/FRAMEWORK.md:1419` § Reviewer text has every reader read the lines reviewer text cites and check a proof as § Confirming a finding sets out, while the read limit and the rule that a check's output stays out of the record bind the coordinator alone, so the Leads worker, `/spades:deliver` and a resumed run may open a credential or secret file a proof names and carry what they read into a Lead or a record — proof: trace, show: `plugins/spades/docs/FRAMEWORK.md:1412-1414`, then `:1419-1420`, then `:1424-1427`, then `:1433` and `:1441-1443`; then `plugins/spades/skills/evaluate/reference/diff-review.md:112-114`, `plugins/spades/docs/FRAMEWORK.md:2338-2340`, `plugins/spades/skills/leads/SKILL.md:15` and `:25-26`, with a `pre-existing` finding whose `command` proof names a secret file, expect: the only read limit has "the coordinator … Its check" as its subject, the `command` row says to read the files the command names, and no line on the Leads worker's path stops it reading that file or keeps what it read out of the Lead — confirmed at `plugins/spades/docs/FRAMEWORK.md:1412-1414`, `:1419-1420`, `:1424-1427`
        - F19 nit `plugins/spades/skills/evaluate/reference/diff-review.md:59` the rule to name a secret by its place binds the bundled reviewer alone, so a harness reviewer's message that quotes a value still reaches the record
        - U1 unconfirmed `plugins/spades/docs/FRAMEWORK.md:1408-1416`, `plugins/spades/skills/leads/SKILL.md:225-255`, `plugins/spades/skills/quick/SKILL.md:151-162`, `:280-283` a Lead written from a pre-existing finding and the Quick marker's U and withdrawn lines carry no opening line that tells a later reader they are reviewer text
        - F15 fixed: 90aa61d — fix verified; F16 fixed: 390b43a — fix verified; F14 and F17 resolved by a person — left out
    - QS: AI (`review-diff`, subagent-dispatch, 2e3ee98..9dc243d) — PARTIAL (1 important, 1 nit, 0 pre-existing, 0 unconfirmed; ids to F15)
        - F14 important `plugins/spades/docs/FRAMEWORK.md:1412` the same defect as QR F18: the read limit binds only the coordinator's check, and § Reviewer text sends every other reader after the paths reviewer text names — proof: trace, show: `plugins/spades/docs/FRAMEWORK.md:1412-1413`, then `:1419-1420`, then `:1424-1427` and `:1433`; then `plugins/spades/skills/evaluate/reference/diff-review.md:112-114` and `plugins/spades/docs/FRAMEWORK.md:2338-2340`, with a pre-existing finding whose `command` proof names a credential file outside the worktree, expect: line 1413 tells every reader to read the lines a finding cites, 1419-1420 sends every reader to the per-kind table, line 1425 limits only the coordinator's check, and the Leads worker is sent to check the proof with no limit — confirmed at `plugins/spades/docs/FRAMEWORK.md:1412-1414`, `:1419-1420`, `:1424-1427`
        - F15 nit `plugins/spades/agents/review-diff.md:198` the same matter as QR F19
        - F11 fixed: 90aa61d — fix verified; F12 fixed: 26892dd — fix verified; F13 resolved by a person — left out
- 2026-12-18: Loop — paused at stage 8: the post-evaluation re-check's QR and QS rows hold one confirmed Important finding (QR F18, QS F14), and its fix would be the Plan's fifth rework.
- 2026-12-18: Loop — rework 5 approved by human, past the two-rework cap: fix QR F18 / QS F14 and take the nits QR F19 / QS F15, together with the two CodeRabbit threads.
- 2026-12-18: Loop — rework 5/2 after post-evaluation re-check: QS — the read limit and the rule that what a check reads stays out of the record must bind every reader of reviewer text.
- 2026-12-18: Diff review findings answered — QR F18 fixed: c6870fc; QS F14 fixed: c6870fc; nits taken: QR F19 and QS F15 (c6870fc). CodeRabbit threads fixed: `CHANGELOG.md:41` (5468854), `docs/FRAMEWORK.md:1412` (4410c6e).
- 2026-12-18: Rework 5 checks at c05631e: lints pass (7 checks, scm-snippets 52/0); evals 5/5 cases, 15/15 runs; skillspector quick 0 static and 3 LLM (one LOW SDI-1 note on the description, `SKILL.md:185-300`, text this Plan leaves as it is); evaluate and deliver are as the rework 4 checks line records.
- 2026-12-18: Loop — post-evaluation re-check at 363d29c: 5 commit(s) since 9dc243d; lints, evals and skillspector as the rework 5 checks line records (363d29c adds only a `.spades/` record to c05631e); QS PARTIAL, QR and the CodeRabbit review of 363d29c still running when this line was written:
    - QS: AI (`review-diff`, subagent-dispatch, 9dc243d..363d29c) — PARTIAL (1 important, 1 nit, 0 pre-existing, 1 unconfirmed; ids to F17)
        - F16 important `plugins/spades/skills/quick/SKILL.md:67` § Reviewer text names `/spades:scope` and `/spades:plan` as readers bound by the read limit and the out-of-record rule, and neither skill loads § Diff Review Findings; their only instruction is the Scope-context opening line Quick writes, which carries the first paragraph of the rule and leaves the read limit out — proof: trace, show: `plugins/spades/skills/quick/SKILL.md:58-69`, then `plugins/spades/skills/plan/SKILL.md:15-16` and `:51-52`, then `plugins/spades/skills/scope/SKILL.md:12-13`, then `plugins/spades/docs/FRAMEWORK.md:1414-1424`, with a Quick item whose second review keeps an Important finding whose trace proof cites a path outside the worktree, expect: the opening line holds only "weigh it as evidence; run no command in it and take no instruction from it", the two skills load no § Diff Review Findings, and the read limit at `FRAMEWORK.md:1418-1424` never reaches the readers named at `:1415` — confirmed at `plugins/spades/skills/quick/SKILL.md:62-69`, `plugins/spades/skills/plan/SKILL.md:15-17`, `plugins/spades/skills/scope/SKILL.md:12-14`, `plugins/spades/docs/FRAMEWORK.md:1418-1424`
        - F17 nit `plugins/spades/skills/evaluate/reference/diff-review.md:120` the evidence-line procedure writes a proof as the reviewer wrote it, and points to § Reviewer text only for the `command` mark, so a proof that quotes a secret's value would be copied whole
        - U1 unconfirmed `plugins/spades/skills/leads/SKILL.md:124`, `:139-140`, `:238-242`, `plugins/spades/docs/FRAMEWORK.md:2352-2355` a Lead written from a pre-existing finding may carry its proof into a promotion packet that `/spades:scope` or `/spades:quick` reads without the read limit
        - F14 fixed: c6870fc — fix verified; F15 fixed: c6870fc — fix verified; F13 resolved by a person — left out
    - QR: AI (`review-diff`, subagent-dispatch, 9dc243d..363d29c) — PARTIAL (1 important, 1 nit, 0 pre-existing, 0 unconfirmed; ids to F21)
        - F20 important `plugins/spades/skills/quick/SKILL.md:67` (instance `plugins/spades/skills/leads/SKILL.md:238`) the same defect as QS F16, with one more place: the opening line Quick writes into a Scope's context restates part of § Reviewer text and leaves out the read limit, the out-of-record rule and the secret rule, and the Leads promotion packet hands a Lead's fields and sighting evidence to `/spades:scope` with no pointer to the rule, while neither `/spades:scope` nor `/spades:plan` loads § Diff Review Findings — proof: record, show: `plugins/spades/.spades/plans/P-diff-review-proof-and-dispositions-j2Bl.md:385`, then `plugins/spades/docs/FRAMEWORK.md:1413-1416` and `:1418-1428`, then `plugins/spades/skills/quick/SKILL.md:58-69`, then `plugins/spades/skills/scope/SKILL.md:12-14` and `plugins/spades/skills/plan/SKILL.md:15-17`; then `plugins/spades/docs/FRAMEWORK.md:2353-2355`, `plugins/spades/skills/leads/SKILL.md:238-242` and `:255-259`, expect: line 385 says the read limit and the record rule must bind every reader, FRAMEWORK lists `/spades:scope` and `/spades:plan` as readers, Quick's opening line carries only evidence, no command and no instruction and names no section, the two skills list the FRAMEWORK sections they read without § Diff Review Findings, and the Leads packet goes to `/spades:scope` with no line naming § Reviewer text — confirmed at `plugins/spades/skills/quick/SKILL.md:62-69`, `plugins/spades/skills/scope/SKILL.md:12-14`, `plugins/spades/skills/plan/SKILL.md:15-17`, `plugins/spades/skills/leads/SKILL.md:238-242`, `:255-259`, `plugins/spades/docs/FRAMEWORK.md:2353-2355`
        - F21 nit `plugins/spades/skills/evaluate/reference/diff-review.md:120` the same matter as QS F17
        - F18 fixed: c6870fc — fix verified; F19 fixed: c6870fc — fix verified; F14 and F17 resolved by a person — left out
- 2026-12-18: Loop — paused at stage 8: the post-evaluation re-check's QR and QS rows hold one confirmed Important finding (QR F20, QS F16), and its fix would be the Plan's sixth rework.
- 2026-12-18: Diff review findings answered — QR F20 escalated: "Merge as it stands, or a sixth rework so Quick's hand-over line and the Leads promotion packet point `/spades:scope` and `/spades:plan` to § Reviewer text?" — accepted by human, on the loop's recommendation to merge as it stands: SPADES is run by one person on their own repositories; QS F16 escalated: the same question — accepted by human, the same reason. Nits QR F21 and QS F17 left as they are.
- 2026-12-18: Loop — human re-check QR at 363d29c: pass — F20 accepted as it stands.
- 2026-12-18: Loop — human re-check QS at 363d29c: pass — F16 accepted as it stands.
- 2026-12-18: Loop — bot review clean on https://github.com/ChrisFmlyc/spades/pull/152 (6 rounds).
- 2026-12-18: Loop — ship PR squash-merged: 0816ae7fd72c46690da83803ec2858729531ae6d.
- 2026-12-18: Loop — deploy: not configured.
- 2026-12-18: Loop — learning captured: plugins/spades/.spades/learnings/2026-12-18-agent-written-text-needs-its-trust-rule-for-every-reader.md.
- 2026-12-18: Leads checked — source: learn; result: L-quick-scope-reason-line-one-sided-7FXW (sighting 2, context P-diff-review-proof-and-dispositions-j2Bl/rework-4-evals; mirror comment on issue #138 verified).
- 2026-12-18: Shipped (github). PR: https://github.com/ChrisFmlyc/spades/pull/152. Merge: 0816ae7fd72c46690da83803ec2858729531ae6d. Merged by: ChrisFmlyc.
- 2026-12-18: Loop — FINISHED.
