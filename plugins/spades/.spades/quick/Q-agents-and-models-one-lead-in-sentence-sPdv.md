---
id: Q-agents-and-models-one-lead-in-sentence-sPdv
id_suffix: sPdv
project: spades-framework
title: "Setup's Agents and models section says follow, and stop for a model the harness lacks"
type: tweak
status: shipped
pr_url: https://github.com/ChrisFmlyc/spades/pull/204
branch: fix/agents-and-models-one-lead-in-sentence
bookkeeping_branches: [chore/ship-agents-and-models-one-lead-in-sentence]
delivery: ai
created: 2027-01-02
updated: 2027-01-02
---

# Setup's Agents and models section says follow, and stop for a model the harness lacks

## What
The `## Agents and models` section `/spades:setup` writes into `AGENTS.md` opens with: "The human has approved the instructions below, so follow them as written. If a model or setting they name is not available, stop and tell the human which one, so that they can correct it (`docs/FRAMEWORK.md § Model and settings`)." `docs/FRAMEWORK.md § Model and settings` holds the same two rules.

## Why
The human asked for it on 2027-01-02 and chose the wording. The three-sentence lead-in said who recorded the instructions and where, which a session does not act on; said that each instruction holds wherever it applies, which is true of any instruction; and said a sub-agent's brief and tools stay as its definition gives them, directly above a bullet that can grant a tool. Its last sentence had a session start the sub-agent on another model and say so once. The human decided that a session which cannot get a named model or setting stops and tells them to correct it, and that the instructions are otherwise followed without a question first.

## Change
`skills/setup/reference/agent-instructions.md` § 5 writes the two sentences as the lead-in. § 1 knows the lead-in as the paragraph that refers to `docs/FRAMEWORK.md § Model and settings`, up to the end of the sentence with that reference, in place of its opening words; a section an earlier release wrote holds that reference in its lead-in too. In `docs/FRAMEWORK.md § Model and settings`, a session follows its instructions as written, without asking the human first; it stops before it starts a sub-agent whose model the harness cannot reach or whose setting the harness cannot apply, does no further work in the run and tells the human which one; and it stops the same way for an orchestrating session it cannot start on a named model. § Dispatch modes keeps `degraded` for sub-agents the instructions give no model or settings, and a bundled agent keeps the tools its definition lists when an instruction names another. Setup 4.24.0 → 4.25.0, plugin 6.24.0 → 6.25.0.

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
- 2027-01-02: Quick-path opened. Type: tweak. Branch: fix/agents-and-models-one-lead-in-sentence. Delivery: ai. Diff review: 1 important, 3 nit, 0 pre-existing, 1 unconfirmed (422ab6d..the item's commit before this review record); F1 fixed: the item's commit. The second review, of the range with that fix, returned 0 important, 2 nit, 0 pre-existing, 0 unconfirmed and found F1 resolved.
    - U1 unconfirmed `plugins/spades/skills/setup/reference/agent-instructions.md:126-135`, `plugins/spades/docs/FRAMEWORK.md:2587-2591`, `:2608-2615` reviewer's suspicion: read on its own in `AGENTS.md`, the lead-in may stop a session over a model that only an instruction for another environment names, or over a sub-agent the run never starts; `FRAMEWORK.md` limits the stop to the session's own instructions and to the moment before a sub-agent starts. No run was made to see how a session reads it.
    - Nits: F2 (the orchestrating-model paragraph named no stop) and F4 (the CHANGELOG did not say an existing section takes the new lead-in on the next setup run) taken in the item's commit. F3 (`skills/loop/SKILL.md` § Pauses has no row for this stop) not taken: Pause 11, a child skill that aborts or refuses, covers it, and a row of its own would bring a second skill into the item. F5 (a stop after failed dispatches named the wrong cause) and F6 (an instruction that names another tool for a bundled agent) from the second review taken in the item's commit, after that review.
- 2027-01-02: Checks on the item's commit: lints pass (`lint-plugin-version` all five at 6.25.0, scm-snippets 52/0, context budgets hold, `lint-pane` holds on the host). Skillspector on `skills/setup/`, static: 8/100 with 1 finding, in `reference/agents-md-block.md`, the same as `main`. A first wording of the lead-in, "Follow the instructions below without asking first", raised a second finding (EA2, autonomous decision making, 15/100); the human chose "The human has approved the instructions below, so follow them as written", which clears it. No eval case runs setup's Step 7 or starts a sub-agent under recorded instructions. A fresh-context agent dry-ran § 1 on three sections: the new lead-in and the lead-in 6.24 wrote each agreed with the record, and a sentence typed after the lead-in read as an instruction and raised the "differ" question. It dry-ran `§ Model and settings` on five cases: a model the harness lacks and a setting it cannot apply each stopped the session before the sub-agent started, an instruction for another environment did not, and a reachable model started with no question to the human.
- 2027-01-02: PR opened: https://github.com/ChrisFmlyc/spades/pull/204.
- 2027-01-02: Bot review, round 1, on 3797a60: two Minor findings from CodeRabbit. The first, that the fallbacks of `/spades:review` and of Evaluate's diff review still reached `degraded` with no condition, was fixed by `/codereview:fix` in cf15e53: both follow `docs/FRAMEWORK.md § Dispatch modes` before a `degraded` run (`review` 3.11.0 → 3.11.1, `evaluate` 3.16.0 → 3.16.1). The second, that the lead-in does not say which instructions its stop covers, was answered on its thread and resolved without a change: the human chose the wording, and `§ Model and settings`, which the lead-in cites, limits the stop; CodeRabbit withdrew it.
- 2027-01-02: Bot review, round 2, on cf15e53: one Minor finding, that Evaluate's diff review named no outcome when a dispatch mode starts the reviewer and gets no review block twice; fixed in 418a866, which calls such a mode spent and sends the row to `§ Dispatch modes` once both are.
- 2027-01-02: Bot review, round 3, on 418a866: one Minor finding, that the stop then also took a disputed finding away from the human; fixed in 16a44a4, which leaves the finding unsettled for the human when the reviewer started and returned no block.
- 2027-01-02: Bot review, round 4, on 16a44a4: one Minor finding, on a case where one mode returns no block and the other cannot start the reviewer for a named model; answered on its thread and resolved without a change, because `§ Model and settings` stops the session before any mode starts a sub-agent whose model or setting the harness lacks. Bot review clean after 4 rounds: 10 of 10 checks passed and no thread open on 16a44a4. Lints passed with each fix in, and skillspector, static, reads 0/100 on `skills/review/` and `skills/evaluate/` and 8/100 on `skills/setup/`, each the same as before the item.
- 2027-01-02: Leads from the bot review, raised from what the fix subagents noticed and left unchanged: L-evaluate-dispatch-stop-leaves-row-without-result-2W0z (issue #205) and L-no-eval-case-for-dispatch-fallback-or-model-stop-bHEy (issue #206), both new; a second sighting each on L-bundled-agent-model-harness-cannot-start-S3Vj (issue #197) and L-no-eval-case-for-setup-svT3 (issue #187). Two open Leads were brought in line with the shipped text: L-tools-note-names-no-test-for-covered-agent-cWs9 (issue #195), whose point on a grant beside a denial in the lead-in is settled, and L-sentence-typed-inside-agents-lead-in-is-dropped-FgLj (issue #193), which now covers only a sentence typed before the end of the lead-in's reference sentence.
- 2027-01-02: Shipped (github). PR: https://github.com/ChrisFmlyc/spades/pull/204. Merge: c06a5d402102829124eb42c14f86022cf5942f2a. Merged by: ChrisFmlyc.
