---
id: Q-agent-instructions-review-leftovers-tesQ
id_suffix: tesQ
project: spades-framework
title: "Settle four leftovers in how agent instructions are read back and followed"
type: tweak
status: shipped
pr_url: https://github.com/ChrisFmlyc/spades/pull/198
branch: fix/agent-instructions-review-leftovers
bookkeeping_branches: [chore/ship-agent-instructions-review-leftovers]
delivery: ai
created: 2027-01-01
updated: 2027-01-01
---

# Settle four leftovers in how agent instructions are read back and followed

## What
`docs/FRAMEWORK.md § Model and settings` reads a sub-agent's model and its settings each on its own, from the instructions that are for the session, and `skills/setup/reference/agent-instructions.md` § 1 shows the note on tools with a stored record and reads text added after the lead-in as an instruction.

## Why
The reviews of Q-setup-agent-instructions-keep-the-description-F3ui (PR #189) and Q-setup-names-the-lead-in-by-its-sentence-H8cL (PR #191) left four points that no Lead recorded: three that the `/codereview:fix` subagents noticed and did not change, and one nit from the second diff review of PR #189. The human asked for the four on the quick path.

## Change
In `§ Model and settings`, a session's instructions are the instructions in the record that are for it, and the sentences on a setting the harness cannot apply and on the orchestrating model read from them. The model-and-settings table has one row for the model and one for the settings, so an instruction that gives a model and no settings leaves the settings at the harness's own. In setup's § 1, the lead-in runs from its opening words to the sentence that refers to `§ Model and settings`, so text a person adds after it in the same paragraph is an instruction and raises the "differ" question; and the note on tools that § 3 describes goes below a record or a section that is shown. Setup 4.23.1 → 4.23.2, plugin 6.23.3 → 6.23.4.

## Gate Check (retrospective)
- [x] Single concern
- [x] ≤ 50 LoC changed
- [x] One file / tight cluster
- [x] No new dependencies
- [x] No schema or migration changes
- [x] No architectural changes
- [x] No security-sensitive code
- [x] No public API or interface breaking changes
- [x] Revertible as one commit
- [x] Existing tests cover the area

## Audit Trail
- 2027-01-01: Quick-path opened. Type: tweak. Branch: fix/agent-instructions-review-leftovers. Delivery: ai. Diff review: 0 important, 2 nit, 0 pre-existing, 1 unconfirmed (243f27f..e04b3e0, the item's commit before the two nits were fixed in it and before this review record); the first review, of 243f27f..963d9ae, returned 0 important, 2 nit, 2 pre-existing, 1 unconfirmed; F1, F2, F5 and F6 fixed: the item's commit; F3 pre-existing: L-sentence-typed-inside-agents-lead-in-is-dropped-FgLj; F4 pre-existing: L-model-start-table-no-order-or-child-settings-Inyv.
    - U1 unconfirmed, first review, `plugins/spades/skills/setup/reference/agent-instructions.md:25-33, :127-139` reviewer's suspicion: the lead-in an earlier release wrote may not end with the reference to `docs/FRAMEWORK.md § Model and settings`, which would leave it without a stated end. Checked with `git show 4a28a29:plugins/spades/skills/setup/reference/agent-instructions.md`: that lead-in ends with the same sentence.
    - U2 unconfirmed, second review, `plugins/spades/docs/FRAMEWORK.md:2591-2609, plugins/spades/agents/review-diff.md:4, plugins/spades/CHANGELOG.md:11-17` reviewer's suspicion: with the start table entered for a default model too, a session in a harness that cannot start Opus would send each bundled agent to a delegation tool, or tell the human each run, in a repository with no record. The sentence above that table was then returned to the reach it has on `main`, a model the session's instructions give, so this item makes no such change; the question is L-bundled-agent-model-harness-cannot-start-S3Vj.
- 2027-01-01: Gate. The human named the four points together for the quick path; they are taken as one concern, how a recorded agent instruction is read back and followed. 43 lines added and 32 removed outside this marker and the Lead records. No eval case runs setup's Step 7 (L-no-eval-case-for-setup-svT3), so criterion 10 rests on the lints, the plugin tests and the practice runs below.
- 2027-01-01: Checks. Lints pass on 963d9ae (`lint-plugin-version` all five at 6.23.4, scm-snippets 52/0, `lint-pane` holds) and are run again on the item's commit before the PR opens. Skillspector on `skills/setup/` at 963d9ae: static 8/100 with 1 finding, full 15/100 with 3 findings, all in `reference/agents-md-block.md` and `reference/backend-migration.md`, which this item leaves as they are. Three practice runs by fresh-context agents reading the changed text: a sentence typed after the lead-in in its paragraph read as an instruction and raised the "differ" question with all four options; a section with the first release's lead-in agreed with its record; a stored record that gives the diff reviewer the Bash tool was shown with the note on tools and Keep; an instruction for another environment was left out of a session's instructions, and a settings-only instruction gave the definition's model with those settings. The third run, on the item's final text of `§ Model and settings`, pinned every pronoun and "that model".
- 2027-01-01: Leads raised from the reviews and practice runs: L-sentence-typed-inside-agents-lead-in-is-dropped-FgLj (issue #193), L-model-start-table-no-order-or-child-settings-Inyv (#194, two sightings), L-tools-note-names-no-test-for-covered-agent-cWs9 (#195), L-environment-instruction-unclear-when-harnesses-nest-Yw1X (#196), L-bundled-agent-model-harness-cannot-start-S3Vj (#197).
- 2027-01-01: Skillspector on the item's commit: static 8/100 with 1 finding, full 10/100 with 2 findings, in the same two files.
- 2027-01-01: PR opened: https://github.com/ChrisFmlyc/spades/pull/198.
- 2027-01-01: Bot review, round 1: one Minor finding from CodeRabbit, that a session starting another orchestrating session read the model from its own instructions where the started session's may name another; fixed by `/codereview:fix` in 900b171, which reads it from the started session's instructions. Lints pass with it in. Its subagent noticed that no rule gives the model when those instructions name none: L-started-orchestrating-session-model-unnamed-Riw2 (issue #199).
- 2027-01-01: Bot review, round 2: one Minor finding from CodeRabbit, that the reworded rule named no model for a started orchestrating session whose instructions name none; fixed by `/codereview:fix` in 1dcfa51, which gives it the starting session's own model. Lints pass with it in. That settles the first point of L-started-orchestrating-session-model-unnamed-Riw2 (issue #199), whose record now holds the two points still open, with a second sighting. With both review fixes the change outside the marker and the Leads is 45 lines added and 32 removed.
- 2027-01-01: Bot review, round 3: one Minor finding from CodeRabbit on the head 32e160e, that no rule says which instruction holds when a scoped and an unscoped instruction both apply to a session and name different orchestrating models; answered on its thread and resolved by `/codereview:fix` without a change, because the same holds on main for every instruction in the record. Leads raised from it: L-no-rule-when-scoped-and-unscoped-instructions-differ-VvxJ (issue #200) and L-setup-accepts-conflicting-drafted-instructions-usW2 (issue #201). Bot review clean after 3 rounds: 10 of 10 checks passed and no thread open on 32e160e.
- 2027-01-01: Shipped (github). PR: https://github.com/ChrisFmlyc/spades/pull/198. Merge: 1ec7ec0fc99d158bc1fe392403fc2a7f3104549c. Merged by: ChrisFmlyc.
