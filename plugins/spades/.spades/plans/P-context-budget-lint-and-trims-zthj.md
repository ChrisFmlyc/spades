---
id: P-context-budget-lint-and-trims-zthj
id_suffix: zthj
scope: S-skill-and-rules-context-budgets
title: "Context budget lint and trims"
depends_on: []
status: shipped
delivery: ai
evaluation: ai
deliverable_type: code
created: 2026-12-18
updated: 2026-12-18
---

# Context budget lint and trims

## Technical Approach

One new lint, `scripts/lint/lint-context-budgets.sh`, holds the four
limits as named values at its top and fails CI when a `SKILL.md`, a
skill description, the consumer block or an unlinked reference file
breaks one. The lint is written first and fails on the tree as it
stands; the other tasks then bring `loop`, `setup`, the consumer block
and ten descriptions inside the limits by moving text to reference
files and pointing at the rule's owner, with a mechanical check that
no moved passage is lost.

Measured on `main` at 4c07f30: `loop/SKILL.md` 819 lines,
`setup/SKILL.md` 527, the fenced consumer block 16,669 bytes, and ten
descriptions over 500 characters (`architecture` 1,085, `setup` 947,
`anti-patterns` 926, `close` 779, `review` 676, `quick` 665,
`review-rules` 621, `leads` 571, `research` 564, `loop` 501). Every
`reference/` file is already linked from its `SKILL.md`.

## Risks & Assumptions

- **The 6,144-byte limit is workable.** A planning draft of the
  consumer block that keeps every rule a session needs before a skill
  loads (the phase order and gates, intake with the ten gate criteria,
  the question-tool rule in full, the project documents, the `repo`
  and `codereview` commands, carry-forward, the skill names and the
  version marker) measures 4,929 bytes. The number does not go back to
  the human.
- **Editing `PATTERNS.md` is an architecture-document change.** Task 1
  replaces its two "under 500 lines" statements with a pointer to the
  lint, as the Scope's fifth criterion requires. The human decides it
  at Approve.
- **Operating Principles has no owning skill.** The four-pillars
  passage and its skill map exist only in the consumer block. The
  Scope's seventh criterion allows a moved passage to land in a
  reference file or the owning skill; neither fits. Task 4 proposes
  `docs/FRAMEWORK.md § The Six Phases`, where the phases the pillars
  describe are defined, and the human rules on it at Approve.
- **A dropped passage is assumed to be owned elsewhere.** Task 4
  checks each one against its owner before removing it; a passage
  without an owner is moved, not dropped.
- **A shorter consumer block may steer agents less well.** Nothing
  measures it: the eval harness loads no project instructions from a
  fixture.
- **Shorter descriptions change when a harness loads a skill.** Task 5
  keeps the key use case first, every trigger phrase that names a
  SPADES noun, and every statement of an outward action (commit, push,
  PR), which `skillspector` reads for disclosure.
- **Moving Stage 8 moves three tested snippets.** `scm-snippets.sh`
  reads a fixed list of documents; a snippet in an unlisted file is
  silently untested. Task 2 adds the new file and checks the case
  count stays at 52.
- **The loop reads more files per run.** Stage 8's reference is read
  for the ship PR and again for the bookkeeping PR.
- The lints run only on Node 22.18 or later; delivery runs them in a
  `node:22` container, and the PR's CI run is the evidence.
- Two full eval runs cost about $6 on the maintainer's login.

## Prior Learnings Considered

- *Skill trigger phrases name a SPADES noun, or the skill loads for unrelated requests* (`2026-10-27-skill-triggers-name-a-spades-noun.md`) — Task 5 keeps a SPADES noun in every trigger it retains, updates the matching README row when a trigger goes, and scans each skill directory on its own.
  Match reason: tags matched [description, triggers]
- *The eval harness loads no fixture project instructions* (`2026-12-18-eval-harness-loads-no-fixture-instructions.md`) — the Plan claims no measurement of the shorter consumer block and runs evals only for the skills and descriptions they exercise.
  Match reason: tags matched [evals, testing]

## Tasks

### Task 1: Budget lint with planted fixtures
- **Posture:** specify-first
- **Effort:** moderate
- **Depends on:** none
- **Description:** Add `scripts/lint/lint-context-budgets.sh`. It fails when a `skills/*/SKILL.md` is longer than 500 lines; when the fenced content of `skills/setup/reference/agents-md-block.md` is larger than 6,144 bytes; when a skill's `description:` is longer than 500 characters after whitespace is collapsed; and when a file under a skill's `reference/` directory is not linked from that skill's `SKILL.md`.
- **Approach:** Bash, with `frontmatter.ts --print` for the description, like the existing lints. The three limits are named values at the top of the script, the one place they are stated. The block is measured as Step 14 copies it: the lines between the opening `markdown` fence and the closing fence, and a missing fence is a failure. A self-test runs on every invocation against planted fixtures under `tests/fixtures/context-budgets/`: one tree that passes and one that fails for each check. Wire it into `run-all.sh` and a `context budgets` job in `.github/workflows/lint.yml`, add its row to `scripts/lint/README.md`, and replace the two "under 500 lines" statements in `PATTERNS.md` with a pointer to the lint.
- **Tests:** The self-test. On the untrimmed tree the lint fails and names `loop`, `setup`, the block and the ten descriptions; that output is kept for the PR.

### Task 2: Bring `loop/SKILL.md` under 500 lines
- **Posture:** specify-first
- **Effort:** significant
- **Depends on:** Task 1
- **Description:** Move the stages an agent reads at one point of a run into reference files, leaving `SKILL.md` at 470 lines or fewer with a read-intent pointer at each stage.
- **Approach:** First write a check that every paragraph, table row and code block of the 819-line file is present, byte for byte, in the new `SKILL.md` or one of its references, and that lists the ones that differ. Then move: Stage 8 (211 lines) to `reference/merge.md` with a table of contents; Stages 9 to 14 (75 lines) to `reference/close-out.md`; Stage 5 (53 lines) to `reference/evaluate-signoff.md`; the finished gate's table and FINISHED block (45 lines) into `reference/finish-checks.md § FINISHED`. Each new file links directly from `SKILL.md`. Add `merge.md` to the document list in `scripts/test/scm-snippets.sh`, and update every pointer that names a moved section: `docs/FRAMEWORK.md`, `docs/EXTENDING-SCM.md § Changing a flow`, `AGENTS.md`, the lint README, and the back-pointers in `finish-checks.md` and `bot-review.md`.
- **Tests:** The no-loss check reports only the pointer lines written for the move. `scm-snippets.sh` passes with 52 cases. The budget lint passes for `loop`.

### Task 3: Bring `setup/SKILL.md` under 500 lines
- **Posture:** discover-first
- **Effort:** brief
- **Depends on:** Task 1
- **Description:** Move one branch of the setup flow that is read at a single step into `reference/`, leaving `SKILL.md` at 490 lines or fewer.
- **Approach:** Read the file and choose among the review-tool and security-tool picks (Steps 4 and 5, 48 lines), the config template (Step 9, 44 lines) and the confirmation block (Step 16, 39 lines): the one whose text is needed at one step only and reads complete on its own. Link it from its step with read-intent. The marker-block state machine stays in `SKILL.md`, as `PATTERNS.md` names it the single source of truth.
- **Tests:** The Task 2 no-loss check, run on `setup`. The budget lint passes for `setup`.

### Task 4: Consumer block within 6,144 bytes
- **Posture:** specify-first
- **Effort:** moderate
- **Depends on:** Task 1
- **Description:** Rewrite the fenced content of `agents-md-block.md` so it holds what a session needs before any skill loads and points at the owner of everything else.
- **Approach:** Start from the planning draft. Before removing a passage, find the place that owns its rule (a skill, or a `docs/FRAMEWORK.md` section) and record the pair in a passage map for the PR: Operating Principles, the 24-row skills table, the six Phase Rules subsections, Review-page ownership, Artefacts Carry Forward, Scope Worktrees and Freshness, the `repo` and `codereview` table with its bootstrap paragraph, Versioning, and Audit Trail. Move Operating Principles to the location the human rules on. Keep the wording of a rule the block shares with `plugins/spades/AGENTS.md` identical where both state it in full. Update the Contents list above the fence, and bump `agents_version` 3.6.1 → 3.7.0.
- **Tests:** The budget lint passes for the block. Each row of the passage map names a file and heading where a grep finds the rule.

### Task 5: Descriptions within 500 characters
- **Posture:** iterate
- **Effort:** moderate
- **Depends on:** Task 1
- **Description:** Shorten the descriptions of `architecture`, `setup`, `anti-patterns`, `close`, `review`, `quick`, `review-rules`, `leads`, `research` and `loop`.
- **Approach:** Third person, key use case first, then when to use it. Keep trigger phrases that name a SPADES noun or the document the skill maintains, keep each statement of a commit, push or PR, and drop repeated triggers and what the body already says. Update the README's "Use when you say" row where a trigger goes.
- **Tests:** The budget lint passes for every description. `skillspector scan --no-llm` on each of the ten directories shows no new finding against `main`. The `question-loads-no-skill` and `quick-declines-auth-change` eval cases pass before and after.

### Task 6: Verify and release
- **Posture:** straight-through — mechanical checks and version fields, with nothing to design.
- **Effort:** moderate
- **Depends on:** Tasks 2, 3, 4, 5
- **Description:** Run every check on the assembled branch and meet the release gate.
- **Approach:** Run `scripts/lint/run-all.sh` in a `node:22` container. Run the full eval suite on `main` at 4c07f30 and on the branch. Scan every edited skill directory with `skillspector`, on `main` and on the branch, with the LLM analysers on the branch. Re-read each edited file, and each file that restates its contract, for the faults in repo-root `AGENTS.md § Writing skills and agent docs`. Bump the plugin 6.13.2 → 6.14.0 in all four places, each edited skill's version, and write the CHANGELOG entry with its `Skills bumped:` line.
- **Tests:** All seven lint checks pass. The eval suite passes on both revisions. The release gate's four checks are reported with `old → new` values.

## Delivery Sequence

1. Task 1 (no dependencies). The lint fails on the tree until Tasks 2 to 5 land.
2. Tasks 2, 3, 4 and 5 (each depends on Task 1; they touch different files, apart from the version fields Task 6 owns).
3. Task 6 (depends on Tasks 2 to 5).

## Testing & Verification

Shipped means: the budget lint and its self-test pass in CI alongside
the six existing checks; `loop` and `setup` are within 500 lines, the
consumer block within 6,144 bytes and all 24 descriptions within 500
characters; the no-loss check and the passage map account for every
passage that left `loop`, `setup` and the block; the eval suite passes
on `main` and on the branch; `skillspector` shows no new finding on an
edited skill; and the PR description carries the moved-passage list,
the scan results for both revisions and both eval results.

## Audit Trail

<!-- Appended by /spades:approve, /spades:deliver, /spades:evaluate,
     /spades:ship, /spades:close. -->

- 2026-12-18: Loop — paused at stage 2: the Plan edits PATTERNS.md (Task 1) and moves Operating Principles out of the consumer block to a location the Scope did not name (Task 4); approve checks 2 to 6 pass.
- 2026-12-18: Approved by human — routing: ai. Notes: architecture change accepted: PATTERNS.md's two "under 500 lines" statements become a pointer to the budget lint; Operating Principles moves from the consumer block to docs/FRAMEWORK.md § The Six Phases.
- 2026-12-18: Deliver phase started — routing: ai, branch: refactor/skill-and-rules-context-budgets.
- 2026-12-18: Deliver phase complete — routing: ai. Tasks completed: 6. Commits: b45e39d, 9a67d4d, 9c72023, a04787c, 8d31578, 68d7967.
- 2026-12-18: Plan ready for evaluation — routing: ai.
- 2026-12-18: Evaluation started — routing: ai.
- 2026-12-18: Verification plan agreed:
    - C1: AI (`lint-context-budgets.sh` self-test `long-skill`; its failures on the untrimmed tree; `run-all.sh` and the `lint` workflow list it) — PASS (`long-skill` rejected at 501 lines; at 4c07f30 the lint failed `loop` at 819 lines and `setup` at 527; `run-all.sh` runs 7 checks; `lint.yml` has a `context-budgets` job)
    - C2: AI (self-test `big-block` and `at-limit`; `no-fence`) — PASS (`big-block` rejected at 6145 bytes, `at-limit` passes at 6144, `no-fence` rejected)
    - C3: AI (self-test `long-description` and `at-limit`) — PASS (rejected at 501 characters, passes at 500)
    - C4: AI (self-test `unlinked-reference`) — PASS (`reference/orphan.md is not linked`)
    - C5: AI (grep for the three limit values outside the script, in `PATTERNS.md`, the lint README and `agents-md-block.md`) — PASS (the values appear in `lint-context-budgets.sh:15-17` only; `PATTERNS.md:40-43`, the lint README row and the block's preamble name the script)
    - C6: AI (`lint-context-budgets.sh` on the branch; line, byte and character counts) — PASS (24 skills and the block within budget: `loop` 467 lines, `setup` 456, block 5,940 bytes, longest description 495 characters)
    - C7: AI (block-for-block comparison of the old `loop` and `setup` files with the new files; a grep for each owner heading in the passage list) — PASS (`loop`: 131 of 138 blocks byte for byte, the 7 others being the frontmatter and six rewritten pointers; `setup`: 102 of 103, the other being the frontmatter; each owner heading in the passage list exists)
    - C8: AI (`skillspector scan` per edited skill on `main` and on the branch, static and with the LLM pass) — PASS (static scores equal on all ten: `architecture` 50, `setup` 8, the rest 0; LLM pass 0 on five, and its findings on `research`, `close` and `leads` are on lines the branch leaves alone and appear on `main` too)
    - C9: AI (release gate: four version places, each edited skill's version, `agents_version`, CHANGELOG entry) — PASS (6.13.2 → 6.14.0 in four places; ten skills bumped; `agents_version` 3.6.1 → 3.7.0; entry under 6.14.0)
    - Q : AI (`run-all.sh` in `node:22`; `claude plugin eval` on `main` and on the branch) — PASS (7 of 7 checks, 52 SCM snippet cases; evals 5/5 cases and 15/15 runs on both)
    - QR: AI (`review-diff`, subagent-dispatch, 4c07f30..68d7967) — PARTIAL (3 important, 4 nit, 3 pre-existing: the consumer block lost the condition that its phase rules describe hand-driven phases; the new loop reference files point at each other against `PATTERNS.md`; `docs/EXTENDING-SCM.md` names content that moved)
- 2026-12-18: Verification plan APPROVED by AI (/spades:loop).
- 2026-12-18: Evaluation — verdict: PARTIAL. Evaluated revision: 68d79672b58331cd9e3789080412c045997318a4. Notes: every acceptance criterion passes; the fresh-context review found three important faults in the moved text and its pointers, which return to Deliver.
- 2026-12-18: Loop — rework 1/2 after PARTIAL: restore the hand-driven condition in the consumer block, route every finish-checks section from loop/SKILL.md, fix two EXTENDING-SCM pointers.
- 2026-12-18: Deliver phase complete — routing: ai. Tasks completed: 6. Commits: fbd9f67, 720ac9d, 66a6d01.
- 2026-12-18: Plan ready for evaluation — routing: ai.
- 2026-12-18: Evaluation started — routing: ai.
- 2026-12-18: Verification plan agreed:
    - C1: AI (`lint-context-budgets.sh` self-test `long-skill`; its failures on the untrimmed tree; `run-all.sh` and the `lint` workflow list it) — PASS (`long-skill` rejected at 501 lines; at 4c07f30 the lint failed `loop` at 819 lines and `setup` at 527; `run-all.sh` runs 7 checks; `lint.yml` has a `context-budgets` job)
    - C2: AI (self-test `big-block` and `at-limit`; `no-fence`) — PASS (`big-block` rejected at 6145 bytes, `at-limit` passes at 6144, `no-fence` rejected)
    - C3: AI (self-test `long-description` and `at-limit`) — PASS (rejected at 501 characters, passes at 500)
    - C4: AI (self-tests `unlinked-reference` and `nested-reference`) — PASS (`reference/orphan.md` and `reference/deep/orphan.md` each reported as not linked)
    - C5: AI (grep for the three limit values outside the script, the Scope and Plan records and the fixtures) — PASS (the values appear in `lint-context-budgets.sh:15-17` only; `PATTERNS.md:40-43`, the lint README row, the block's preamble and the 6.14.0 CHANGELOG entry name the script)
    - C6: AI (`lint-context-budgets.sh` on the branch; line, byte and character counts) — PASS (24 skills and the block within budget: `loop` 472 lines, `setup` 456, block 6,097 bytes, longest description 495 characters)
    - C7: AI (block-for-block comparison of the old `loop`, `finish-checks`, `bot-review` and `setup` files with the new files; a grep for each owner heading in the passage list) — PASS (`loop`: 131 of 138 blocks byte for byte; `finish-checks`: 88 of 94; `bot-review`: 21 of 22; `setup`: 102 of 103; every other block is a frontmatter, contents or pointer line rewritten for the new locations; each owner heading in the passage list exists)
    - C8: AI (`skillspector scan` per edited skill on `main` and on the branch, static and with the LLM pass; `loop` and `setup` scanned again after the rework) — PASS (static scores equal on all ten: `architecture` 50, `setup` 8, the rest 0; `loop` 0 and `setup` 8 with the LLM pass at 720ac9d, `setup`'s one finding being the skill-list finding `main` has; the LLM findings on `research`, `close` and `leads` are on lines the branch leaves alone and appear on `main` too)
    - C9: AI (release gate: four version places, each edited skill's version, `agents_version`, CHANGELOG entry) — PASS (6.13.2 → 6.14.0 in four places; ten skills bumped, matching the ten changed skill directories; `agents_version` 3.6.1 → 3.7.0; entry under 6.14.0)
    - Q : AI (`run-all.sh` in `node:22`; `claude plugin eval` on `main` and on the branch) — PASS (7 of 7 checks and 52 SCM snippet cases at 66a6d01; evals 5/5 cases and 15/15 runs on `main` and at 720ac9d, after which only the CHANGELOG changed)
    - QR: AI (`review-diff`, subagent-dispatch, 68d7967..66a6d01) — PASS (0 important, 1 nit, 2 pre-existing on 68d7967..fbd9f67, with the three earlier important findings verified fixed; the nit and one pre-existing finding fixed in 720ac9d; 0 important, 0 nit, 1 pre-existing on fbd9f67..66a6d01)
- 2026-12-18: Verification plan APPROVED by AI (/spades:loop).
- 2026-12-18: Leads checked — source: evaluate; result: L-manifest-descriptions-stale-inventory-gN5R, L-research-leads-capture-undisclosed-rW8r, L-close-bookkeeping-merge-undisclosed-2QfU, L-leads-linear-mirror-undisclosed-mtAT, L-spades-root-ignore-rules-missing-LSEp, L-agent-backend-statement-drift-GSnt. For the PARTIAL verdict at 68d7967: four new Leads (issues #142 to #145), a second sighting on two existing ones (#136, and #146 opened for the backend statement), each issue read back open.
- 2026-12-18: Evaluation — verdict: PASS. Evaluated revision: 66a6d0111f0dbd6fdf2ba99d9a0937e22ee2eba6. Notes: all nine acceptance criteria hold, the seven lints and the eval suite pass, and the re-review verified the rework with no important finding. The moved text is word for word; the consumer block says again that its phase rules describe phases driven by hand.
- 2026-12-18: Loop — evaluate sign-off: AI (all 11 rows AI-verified).
- 2026-12-18: Leads checked — source: evaluate; result: L-manifest-descriptions-stale-inventory-gN5R. For the PASS verdict at 66a6d01: the re-review's one pre-existing finding is already recorded under its observation key, so no sighting was added; the six Leads from the PARTIAL check are unchanged and issues #136 and #142 to #146 read back open.
- 2026-12-18: Ship phase started — deliverable_type: code.
- 2026-12-18: PR opened: https://github.com/ChrisFmlyc/spades/pull/147.
- 2026-12-18: Loop — bot review clean on https://github.com/ChrisFmlyc/spades/pull/147 (3 rounds).
- 2026-12-18: Loop — post-evaluation re-check at 98723a1: 4 commit(s) since 66a6d01; C1 to C4 PASS (the lint's ten planted trees behave, the two for fenced and commented links included), C5 PASS (the limit values appear in `lint-context-budgets.sh:15-17` only), C6 PASS (`loop` 472 lines, `setup` 456, block 6,097 bytes), C7 PASS (`setup`: 101 of 103 blocks byte for byte, the config template's `review_bots` comment now naming Step 5), C8 PASS (`setup` scanned again at e26dd61: 8/100 static and with the LLM pass, the one finding `main` has), C9 PASS (`setup` already at 4.17.1 in this PR), Q PASS (7 of 7 checks and 52 SCM snippet cases; evals not run again, since no case exercises `setup` and no other skill, agent or eval file changed), QR PASS (`review-diff`, subagent-dispatch, 66a6d01..98723a1: 0 important, 2 nit, 1 pre-existing; nits: the link parser reads inline code spans as prose, and its fragment, title and angle-bracket branches have no planted case).
- 2026-12-18: Loop — paused at stage 8: the squash-merge of PR #147 at 98723a1 waits for the human; every pre-merge assertion holds.
- 2026-12-18: Loop — ship PR squash-merged: cb88aa09b3fd87445344e7461b74b477a929902a (the human ran the merge).
- 2026-12-18: Loop — deploy: not configured.
- 2026-12-18: Loop — learning captured: plugins/spades/.spades/learnings/2026-12-18-byte-comparison-misses-conditions-and-pointers.md.
- 2026-12-18: Leads checked — source: learn; result: L-no-lint-for-nested-reference-pointers-NCAV, L-budget-lint-link-parser-reads-code-spans-tIen. Two new Leads: no lint checks that a reference file names no other (#148), and the two nits the last diff review left on the budget lint's link parser (#149); both issues read back open.
- 2026-12-18: Shipped (github). PR: https://github.com/ChrisFmlyc/spades/pull/147. Merge: cb88aa09b3fd87445344e7461b74b477a929902a. Merged by: ChrisFmlyc.
- 2026-12-18: Loop — FINISHED.
