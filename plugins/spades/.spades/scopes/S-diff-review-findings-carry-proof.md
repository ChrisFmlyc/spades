---
id: S-diff-review-findings-carry-proof
title: "Diff-review findings carry proof"
project: spades-framework
status: done
branch: feat/diff-review-findings-carry-proof
base_commit: bead77c5d2d7652773f3e77473ca802e5ff0e3de
type: feature
priority: medium
origin: ad-hoc
created: 2026-12-18
updated: 2026-12-18
---

# Diff-review findings carry proof

## Statement of Intent

A diff-review finding that sends work back to Deliver is one the
coordinator has confirmed, and every Important finding ends with a
recorded answer.

## Acceptance Criteria

- [ ] Each `review-diff` finding carries a `proof` field: the command, input, test or trace that shows the failure.
- [ ] `review-diff` returns an `unconfirmed` list, each entry a suspected defect with where the reviewer looked. Unconfirmed entries never set a row's verdict.
- [ ] `/spades:evaluate` checks each Important finding's proof against the worktree before the `QR` or `QS` row becomes PARTIAL. A finding it cannot confirm moves to the unconfirmed list, which the row's evidence shows.
- [ ] Every Important finding ends with one disposition, recorded in the row's evidence and passed to the re-review: `fixed` with the commit, `contested` citing evidence the reviewer could read, `escalated` to the human, or `pre-existing` with its Lead.
- [ ] Under `/spades:loop`, an escalated finding or a contested finding without cited evidence makes the Evaluate sign-off a human one.
- [ ] `/spades:quick`'s diff review and the `REVIEW.md` template's Writing Findings and Re-review sections follow the same contract, which is stated once and pointed to from the other places.
- [ ] `lint-agents.sh` and `lint-examples.sh` pass, and the examples show a finding with proof and a disposition.
- [ ] Every edited skill is scanned with `skillspector`, and the PR reports the result for `main` and for the branch.
- [ ] The release gate in `plugins/spades/AGENTS.md § Versioning` is met.

## Architectural Constraints

- `docs/FRAMEWORK.md § The human gate` owns when the loop answers for the human; criterion 5 is a change to that section, not a second rule elsewhere.
- `REVIEW.md`, when a consumer repo has one, takes precedence over the reviewer's defaults. Consumer `REVIEW.md` files written before this change keep working.
- The `spades-diff-review` JSON block stays the reviewer's output contract; new fields are additive.
- No SCM driver flow changes. The PR description says so for `local-git`, `github` and `gitlab`.

## Dependencies

None. The planted-defect case in `S-behavioural-evals-for-skills` can measure the reviewer before and after.

## Context

- **Upstream:** a comparison with `fuseboxhq/spade-framework` v6.1.0 on 2026-12-17. Its reviewer gives each finding a location, a reason and a way to show it fails; its coordinator reproduces the evidence before accepting a finding; and each finding ends as fixed, contested, escalated or pre-existing.
- **On `main` at 10365ec:** a `review-diff` finding has `message` and `fix`; a finding the reviewer cannot place is left out; `/spades:evaluate` maps an Important finding straight to PARTIAL; a re-review receives earlier findings "with how each was answered", with no fixed vocabulary.
- **Downstream:** `/spades:evaluate`, `/spades:quick`, `/spades:loop` Stage 5, `/spades:review-rules` and its template, and the Leads handoff for pre-existing findings.
- **Related:** `agents/review-diff.md`, `skills/evaluate/SKILL.md` (Diff review rows).

## Out of Scope

- The four-persona Plan panel (`/spades:review`) and its report format.
- Review-bot findings, which the `codereview` plugin owns.
- Adding review lenses beyond `general` and `security`.
- A cap on review rounds; `docs/FRAMEWORK.md § Bounded back-edges` keeps the rework cap.

## Risk / Unknowns

- A proof requirement may push real findings that are hard to demonstrate into the unconfirmed list. The list keeps them visible, and an intent gap still cites the record line that names the missing deliverable.
- The evidence that this improves review comes from another project's practice, not from a measurement here.
- Checking proof adds work to every Evaluate. The Plan says which proofs the coordinator runs and which it reads.

## Delivery Preference

Mostly AI-delivered.

## Audit Trail

<!-- Appended by /spades:plan, /spades:approve, /spades:evaluate,
     /spades:ship, /spades:close. -->

- 2026-12-18: Plan drafted — P-diff-review-proof-and-dispositions-j2Bl.
- 2026-12-18: Plan P-diff-review-proof-and-dispositions-j2Bl approved by AI (/spades:loop) — routing: ai.
- 2026-12-18: Delivery established — branch: feat/diff-review-findings-carry-proof, base: bead77c5d2d7652773f3e77473ca802e5ff0e3de.
- 2026-12-18: All plans shipped. Scope done. Outcome: none.
