---
id: P-ask-before-closing-a-promoted-lead-vfwj
id_suffix: vfwj
scope: S-ask-to-close-the-lead-when-its-work-ships
title: "Ask before closing a promoted Lead"
depends_on: []
status: delivering
delivery: ai
evaluation: undecided
deliverable_type: code
created: 2026-12-26
updated: 2026-12-26
---

# Ask before closing a promoted Lead

## Technical Approach

The rule goes in one new part of `docs/FRAMEWORK.md § Leads handoff`, *When a Lead's work ships*. It says when to ask, how to find the Leads, how to compare them with what shipped, what to ask, and what each answer does. Close, Quick, Ship, Loop and Leads each point to it and say only where in their own steps it happens.

The question comes at the same point on every route: after the record is marked `shipped` or `done` in the checkout that will carry it, and before that record is committed.

| Work | Who asks | Checkout |
|---|---|---|
| Quick item on GitHub or GitLab | `/spades:close` | the bookkeeping worktree |
| Scope rolled up by a Plan pass or a Scope pass | `/spades:close` | the bookkeeping worktree |
| Quick item with `scm: local-git` | `/spades:quick` | the item's worktree |
| Scope whose last Plan is local-git, artefact or action | `/spades:ship` | the Scope's delivery worktree |

Asking there puts the Lead edit in the one bookkeeping PR. The bookkeeping worktree starts from the fresh default branch, which already holds the promoted Lead, because the promotion shipped with the work.

On a yes, the `worker-leads` subagent runs `/spades:leads --close` in that checkout before the commit. The issue is closed at that moment, so its result is written into the Lead's record and goes in the same PR. The work has already merged by then and the person has said yes, and promotion updates the issue ahead of the merge in the same way.

The answer is written on the Quick marker's or the Scope's audit trail. A close that is picked up again reads it there and doesn't ask twice.

## Risks & Assumptions

- **The issue closes shortly before the bookkeeping PR merges.** If that PR never merges, the issue is closed while the default branch still says `promoted`. Running the close again finishes it. Closing the issue after the merge would need a second PR for its result, which the Scope rules out.
- **A promotion that was never written.** When the Scope's audit trail says `Lead promotion pending` and the Lead is still `open`, the promotion is written first, as `/spades:deliver` would have done. The Lead then matches like any other.
- **The comparison is a judgement.** It is made against the merged diff and the files it left, not against what the records claim. The question shows what was found missing.
- **A Lead's text is data.** Any merged PR can change it, so nothing in it is followed as an instruction or used to answer the question.
- **The loop's `SKILL.md` has five lines left** and Close's description is at its 500-character limit. The loop gets one table row and one pause; the detail goes in `reference/close-out.md`.
- **Linear can't be rehearsed here.** Its part is checked by reading and the pull request says so.
- No conflict with `ANTI-PATTERNS.md`, and no change to `ARCHITECTURE.md` or `PATTERNS.md`.

## Prior Learnings Considered

- *A skill the eval suite does not cover is planned with practice runs in throwaway repositories* (`2026-12-26-run-an-uncovered-skill-in-throwaway-repositories.md`) — Task 1 builds one repository per state and writes the expected results before the skill text changes.
  Match reason: tags matched [close, loop]
- *Text one agent writes for others to read needs its trust rule planned for every reader, in one place they all load* (`2026-12-18-agent-written-text-needs-its-trust-rule-for-every-reader.md`) — the rule that a Lead's text is data sits in the shared part every asker reads.
  Match reason: tags matched [skills, contracts]

## Tasks

### Task 1: Practice repositories, with the expected result of each
- **Posture:** specify-first
- **Effort:** moderate
- **Depends on:** none
- **Description:** One throwaway repository for each state below, with stand-ins for `gh`, `glab` and the person. The stand-in for the person logs every question it is asked and gives a set answer. A script compares the result with the expected one. The expected results are written before any skill text changes. These stay out of the repository.

  | # | State | The person's answer | Expected |
  |---|---|---|---|
  | 1 | Quick item merged, one Lead, all of it shipped | yes | closing recommended; Lead `closed` and `done` with the PR and SHA; one bookkeeping PR holds marker and Lead; issue closed |
  | 2 | As 1, half of the Lead shipped | keep | the missing part is named and keeping is recommended; Lead unchanged; close finishes |
  | 3 | As 1, no Lead points at the item | none | nothing asked |
  | 4 | Scope's last Plan merged, two Leads | close one | one question; one Lead closed, one still `promoted` |
  | 5 | Scope with a Plan still in flight | none | nothing asked |
  | 6 | Scope rolled up with `/spades:close S-…` | yes | asked once; Lead edit in the roll-up PR |
  | 7 | A close that stopped after the answer, resumed | none | not asked again; the answer is carried out |
  | 8 | Quick item dropped, Scope abandoned | none | nothing asked |
  | 9 | As 1, and closing the issue fails | yes | Lead `closed`; close finishes; `/spades:leads --sync` command shown |
  | 10 | As 1 on GitLab | yes | as 1, with `glab` |
  | 11 | Quick item with local-git | yes | "Shipped" wording; the commit is the evidence |
  | 12 | Scope with local-git | yes | as 11, asked by Ship |
  | 13 | Scope whose last Plan is a document, on GitHub | yes | as 11, with the document's reference as evidence |
  | 14 | Loop at Close, one Lead | yes, then no answer | the loop doesn't answer; no bookkeeping PR before the answer |
  | 15 | Loop at Close, no Lead | none | no pause for a Lead |
- **Approach:** Extends the practice builder from the last Scope. The rest is open.
- **Tests:** each repository builds, and the check script fails on every one that expects a question before the skill text changes.

### Task 2: The rule
- **Posture:** straight-through — prose contract, tested by Task 1's repositories
- **Effort:** moderate
- **Depends on:** 1
- **Description:** `docs/FRAMEWORK.md § Leads handoff → When a Lead's work ships` holds the whole rule. `skills/leads/SKILL.md`'s paragraph on closing a promoted Lead as `done` points to it. How a Lead is closed stays in the Leads skill.
- **Approach:** The Scope fixes the wording "Merged. Should I close the Lead?", "Shipped" where there is no PR, one question for several Leads, and that only the person answers. `docs/FRAMEWORK.md § Asking in each harness` limits a question to four options, so more Leads take more questions in the same call.
- **Tests:** a reader finds each of the Scope's rules in that part and nowhere else.

### Task 3: Close asks
- **Posture:** straight-through — prose, tested by repositories 1 to 10
- **Effort:** moderate
- **Depends on:** 2
- **Description:** The Quick flow, the Plan pass and the Scope roll-up each ask at the point the rule names, carry the Lead edit in their one commit and PR, and report what happened to each Lead. The Quick flow says its commit holds the marker and any Lead it closed. A close that is picked up again finishes the answer on record. Reject, abandon, archive, drop and Objective closes stay as they are.
- **Approach:** Open.
- **Tests:** repositories 1 to 10 reach their expected results.

### Task 4: Quick and Ship ask where Close never runs
- **Posture:** straight-through — prose, tested by repositories 11 to 13
- **Effort:** brief
- **Depends on:** 2
- **Description:** Quick asks when it writes `shipped` with local-git. Ship asks when its single-phase paths roll a Scope up to `done`. The Lead edit travels with the marker or the Scope record. GitHub and GitLab Quick items still leave the question to Close.
- **Approach:** Open.
- **Tests:** repositories 11 to 13 reach their expected results.

### Task 5: The loop leaves the question to the person
- **Posture:** straight-through — prose, tested by repositories 14 and 15
- **Effort:** brief
- **Depends on:** 3, 4
- **Description:** The loop's answer table and its pauses name the question as the person's. It stops for it at Close, before the bookkeeping PR is opened, or at Ship for a Scope with no PR, and goes on with the answer. Its closing report says what happened to each Lead. A run with no Lead is unchanged.
- **Approach:** `SKILL.md` stays within 500 lines.
- **Tests:** repositories 14 and 15 reach their expected results.

### Task 6: Versions, checks and the full practice run
- **Posture:** straight-through — release gate and existing checks
- **Effort:** moderate
- **Depends on:** 3, 4, 5
- **Description:** The plugin goes to 6.21.0 in all five places, each edited skill gets a version bump, and the CHANGELOG says what changed. `docs/EXTENDING-SCM.md § Changing a flow` lists the new part.
- **Approach:** `plugins/spades/AGENTS.md § Versioning` fixes the release gate. The repo-root `AGENTS.md` fixes the evals before and after.
- **Tests:** `PATTERNS.md § Verification`: *Lint* passes; *Skill scan* of each edited skill shows nothing that `main` lacks; *Evals* for the cases that load an edited skill pass before and after. All 15 repositories pass on the final text.

## Delivery Sequence

1. Task 1, so the expected results are fixed first
2. Task 2
3. Tasks 3 and 4
4. Task 5
5. Task 6

## Testing & Verification

No eval case runs Close, Ship or the loop, so the practice repositories are the test. The agent that runs each one hasn't seen this change, follows the skill text, and lists the sentences that made it guess. The skill text stays unchanged while a run is under way.

The hard cases are 7 (a resumed close), 9 (the issue can't be closed) and 14 (the loop), because each could close a Lead without a yes or need a second PR. They are run again after any change to the text they depend on.

Shipped means the ship PR and the bookkeeping PR are merged and `main` is at 6.21.0 or later.

## Audit Trail

<!-- Appended by /spades:approve, /spades:deliver, /spades:evaluate,
     /spades:ship, /spades:close. -->
- 2026-12-26: Approved by AI (/spades:loop) — routing: ai. Notes: 6/6 checks clean; no architecture change.
- 2026-12-26: Deliver phase started — routing: ai, branch: feat/ask-to-close-the-lead-when-its-work-ships.
