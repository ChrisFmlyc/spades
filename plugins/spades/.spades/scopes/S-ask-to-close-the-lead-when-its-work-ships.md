---
id: S-ask-to-close-the-lead-when-its-work-ships
title: "Ask to close the Lead when its work ships"
project: spades-framework
status: delivering
branch: feat/ask-to-close-the-lead-when-its-work-ships
base_commit: 6332a41dcf45f2e0546886c74cac122f55ddc2b8
documentation_branch: docs/close-promoted-lead-scope
type: feature
priority: high
origin: ad-hoc
created: 2026-12-26
updated: 2026-12-26
---

# Ask to close the Lead when its work ships

## Statement of Intent

When work that came from a Lead has shipped, SPADES asks the person "Merged. Should I close the Lead?". Leads then stop sitting at `promoted` after their fix is out. The person decides every time. On a yes, SPADES closes the Lead and its issue as part of the same close.

## Acceptance Criteria

- [ ] **Asked once, at the right moment.** SPADES looks for Leads at `status: promoted` whose `promoted_to:` is the finished work. It asks when a Quick item is marked shipped, or when a whole Scope becomes `done`, on either route that rolls a Scope up. Several Leads make one question, where the person picks which to close. Nothing is asked when no Lead matches, when a Scope still has Plans to ship, or when work is dropped, rejected or abandoned. Decided by a practice run for each of these.
- [ ] **The question says what was left out.** Before asking, SPADES compares what shipped with the Lead's *What* and *Suggested action*. When all of it shipped, closing is the recommended answer. When part of it did not, the question names that part and keeping the Lead is the recommended answer. Decided by one practice run where the PR covers the whole Lead and one where it covers half.
- [ ] **Yes closes the Lead in the same bookkeeping PR.** The Lead is closed as `done` by the rules of `/spades:leads --close`, with the PR and merge SHA as evidence. The Lead edit is in the one bookkeeping PR and its GitHub, GitLab or Linear issue is closed. When the issue can't be closed, the Lead stays closed, the close finishes, and the person gets the `/spades:leads --sync` command. No Lead edit is left uncommitted in a worktree. Decided by practice runs with stand-in `gh` and `glab`, one of them failing, and by reading for Linear.
- [ ] **No leaves the Lead alone.** The Lead stays `promoted`, its issue stays open, and the close finishes as normal. The answer is recorded, so a close that is picked up again doesn't ask twice. Decided by a practice run that stops after the answer and is resumed.
- [ ] **Asked where Close never runs.** Quick and Ship ask the same question when they finish the work themselves: with `scm: local-git`, and when a Scope ends with an artefact or action Plan on any SCM. It then reads "Shipped. Should I close the Lead?", and the evidence is the commit, or the artefact or action record. Decided by a practice run each for a local-git Quick item, a local-git Scope and an artefact Scope.
- [ ] **The loop leaves it to the person.** `/spades:loop` never answers this question. It pauses once the work has shipped and before the bookkeeping PR is opened, and continues with the answer. A run whose work came from no Lead has no such pause. Decided by a practice run of both.
- [ ] **One rule, and the checks pass.** The rule is written in one place, and Close, Quick, Ship, Loop and Leads point to it. No file still says the Quick bookkeeping commit holds the marker only. Decided by a search of the plugin, all lints, a skillspector scan of each edited skill before and after, the evals that cover them, and the release gate.

## Architectural Constraints

- Follows `ARCHITECTURE.md`, `PATTERNS.md` and `ANTI-PATTERNS.md`.
- How a Lead is closed stays in `skills/leads/SKILL.md`, done by its worker. The other skills ask the question and hand over the answer.
- Lead fields, status values and the `--close` and `--sync` commands stay as they are.
- GitHub, GitLab and local-git change in the same PR.
- The loop's `SKILL.md` is at 495 of its 500 lines, so its part has to be short or go in a reference file.

## Dependencies

None.

## Context

- **Upstream:** `/spades:leads --promote` sets `promoted_to:`. For a Scope, `/spades:deliver` writes it in the delivery worktree, so it reaches the default branch with the Scope's PR.
- **Downstream:** the Leads list, and the GitHub, GitLab or Linear issue for each Lead.
- **Related:** `S-remove-worktrees-once-their-work-has-shipped`, whose cleanup runs after this and keeps a worktree that holds an uncommitted Lead edit. `L-quick-scope-reason-line-one-sided-7FXW` (#138), promoted to a Quick item and closed as a separate step, shows the evidence a closed Lead carries.
- **Sources:** the request. It reports seven Leads still `promoted` after their work had shipped, seen on 6.19.1, and names the files to change: `skills/close/reference/flow-quick.md` (Q3, Q5), `flow-plan-pass.md` (P3.2) and `flow-status-change.md` (Scope roll-up), `skills/loop/SKILL.md` and its `reference/close-out.md`, and `skills/leads/SKILL.md`. The person also decided that Quick and Ship ask too, and that the loop waits for the answer.

## Out of Scope

- Closing a Lead without the person's yes.
- Cleaning up Leads that are already stuck at `promoted`.
- Leads promoted to a document, where `promoted_to:` holds a path or a link. They still close with `/spades:leads --close`.

## Risk / Unknowns

- **When to close the issue.** The Leads rules write the issue's result into the Lead's record, which has to be in the bookkeeping PR. Close updates Linear only after that PR has merged. The Plan settles the order without needing a second PR.
- **A promotion that was never written.** A Scope notes `Lead promotion pending` until its first delivery writes `promoted_to:`. If that step was missed, no Lead matches and nothing is asked. The Plan decides whether that note counts as a match.
- **The comparison is a judgement.** SPADES can misjudge what was left out, so the question shows what it found.
- **No eval case runs Close or the loop.** Practice runs in throwaway repositories are the test, as in `.spades/learnings/2026-12-26-run-an-uncovered-skill-in-throwaway-repositories.md`.

## Delivery Preference

Mostly AI-delivered.

## Audit Trail

<!-- Appended by /spades:plan, /spades:approve, /spades:evaluate,
     /spades:ship, /spades:close. -->
- 2026-12-26: Plan drafted — P-ask-before-closing-a-promoted-lead-vfwj.
- 2026-12-26: Plan P-ask-before-closing-a-promoted-lead-vfwj approved by AI (/spades:loop) — routing: ai.
- 2026-12-26: Scope worktree established. Branch: feat/ask-to-close-the-lead-when-its-work-ships. Base: 6332a41dcf45f2e0546886c74cac122f55ddc2b8.
- 2026-12-26: Records carried over from docs/close-promoted-lead-scope: .spades/scopes/S-ask-to-close-the-lead-when-its-work-ships.md 199078a9bafa44ca4eb593c871cc46c692c06363, .spades/plans/P-ask-before-closing-a-promoted-lead-vfwj.md f596bbeffbe39cc67edc25ba4277659a900299d4.
