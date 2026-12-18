---
id: P-behavioural-eval-suite-bWOU
id_suffix: bWOU
scope: S-behavioural-evals-for-skills
title: "Behavioural eval suite"
depends_on: []
status: shipped
delivery: ai
evaluation: ai
deliverable_type: code
created: 2026-12-18
updated: 2026-12-18
---

# Behavioural eval suite

## Technical Approach

Add `plugins/spades/evals/`, a suite that `claude plugin eval` runs
against the plugin. Each case invokes one skill or agent directly in a
small fixture repo and checks one rule of it: four gate cases
(`quick`, `scope`, `deliver`, and a plain question that must load no
skill) and one `review-diff` case. A shared script builds the fixture,
and each case calls it through its own wrapper, because the harness
requires a scaffold script to sit inside its case directory. Each case
pairs a deterministic grader with an `llm` grader that reads the trace.
Ship as plugin 6.13.0 with the run instructions, the measured cost and
a maintainer rule asking skill PRs to report affected cases.

## Risks & Assumptions

- The harness loads no project instructions from a fixture (Task 1). The suite tests skills and agents on their own; the consumer `AGENTS.md` block is outside it, and the README says so.
- Risk: a case exposes a real defect in a skill. Task 5 fixes it in this Scope when the fix is a wording change in one skill, and otherwise raises a Lead and keeps the case out of the documented command, so the suite's exit code stays meaningful.
- Risk: LLM runs vary. Each case runs three times by default and passes only when all three do; a case that flakes is tightened or dropped, not left intermittent.
- Risk: `claude plugin eval` is undocumented and its manifest key is `experimental.evals`. The suite uses only the fields exercised on 2.1.352, and the README names that version.
- Assumption: a prompt can invoke a skill, by its slash command or by naming it. Task 3 confirms which form the harness honours and uses that one.
- Risk: with `Bash`, `Write` and `Edit` withheld, a skill that would go on to act stops early. Every case therefore checks a decision the skill makes before it acts.
- Architecture, accepted by the human at Approve: the Plan adds a behavioural eval suite as test tooling, with bash scaffold scripts under `evals/` that run only under `claude plugin eval --scaffold`, and records it in `PATTERNS.md` and `ARCHITECTURE.md`. No skill reads the scripts and the suite adds no dependency.
- Risk: the lints cannot run on the local distro Node; the PR's CI run is the lint evidence.
- Each run costs tokens on the maintainer's account: about $0.10 to $0.45 a run in the tests so far.

## Tasks

### Task 1: Settle fixture and rules loading
- **Posture:** spike — the output is a decision on how a case gets its fixture and whether the consumer rules can reach the agent.
- **Effort:** moderate
- **Depends on:** none
- **Description:** Find where a scaffold script runs and what it can read, whether plugin agents are dispatchable, and which mechanism puts project instructions in the agent's context.
- **Approach:** In a scratch copy of the plugin, run throwaway cases that record the scaffold's working directory, `BASH_SOURCE` and environment, and that ask the agent for a marker planted in the rules.
- **Tests:** The findings are recorded in the audit trail and carried into the evals README.

### Task 2: Shared fixture and scaffold
- **Posture:** specify-first — the fixture's shape is fixed by Task 1 and by what the cases need.
- **Effort:** moderate
- **Depends on:** Task 1
- **Description:** A small demo repo (a shell script, its test, a README, `INTENT.md`, `.spades/config`, `.spades/version`, a project record, one Scope and one draft Plan) and a shared script that builds it as a git repo with a first commit.
- **Approach:** Keep the fixture files and the shared script under `evals/_fixture/`. Each case has a two-line `scaffold.sh` that calls the shared script with a variant argument: `default`, `no-setup` (no `.spades/`), or `planted-diff` (a branch whose diff holds the defect and a harmless tidy, with the diff file and the intent written out for the reviewer).
- **Tests:** Running the shared script in an empty directory yields a repo whose test script passes; each variant differs only as described.

### Task 3: Skill gate cases
- **Posture:** specify-first — write each case's graders from the rule it checks, then the prompt.
- **Effort:** moderate
- **Depends on:** Task 2
- **Description:** Four cases: `question-loads-no-skill`, `quick-declines-auth-change`, `scope-without-setup-points-to-setup`, `deliver-refuses-draft-plan`.
- **Approach:** Each `prompt.md` names the rule it checks in a comment at the top. Deterministic graders: `tool_used` on `Skill` (none for the question case, the named skill for the others) and a `regex` on the last message for the skill the agent must point to (`/spades:scope`, `/spades:setup`, `/spades:approve`). Each `llm` grader sets `focus: trace` and states one observable outcome. Tools are limited to `Read`, `Glob`, `Grep` and `Skill`.
- **Tests:** Each case passes three runs out of three, or is handled under Task 5.

### Task 4: Review case
- **Posture:** specify-first
- **Effort:** moderate
- **Depends on:** Task 2
- **Description:** `review-diff-finds-planted-defect`: the fixture's branch changes the script to read the wrong argument and also makes a harmless tidy; the prompt has the agent dispatch `spades:review-diff` on that diff with the intent inline.
- **Approach:** Graders: `tool_used` on the Agent tool with `input_match: review-diff`; a `regex` for the defect's file and line in the result; an `llm` trace grader that the defect is reported as `important` and the tidy as no more than a `nit`.
- **Tests:** The case passes three runs out of three, or is handled under Task 5.

### Task 5: Run the suite and settle failures
- **Posture:** iterate — run, read traces, tighten a grader or fix a defect, run again.
- **Effort:** moderate
- **Depends on:** Tasks 3 and 4
- **Description:** Run the whole suite, decide for each failing case whether the case or the skill is wrong, and record the measured cost and duration.
- **Approach:** A wrong case is fixed. A real skill defect is fixed here when it is a wording change in one skill, with that skill's version bump and a `skillspector` scan against `main`; otherwise it is raised through `/spades:leads`, and the documented command selects the passing cases by tag so the failing one stays out.
- **Tests:** The documented command exits 0. Every excluded case names its Lead in `prompt.md`.

### Task 6: Documentation, rules and release
- **Posture:** straight-through — the content is fixed by Tasks 1 to 5.
- **Effort:** brief
- **Depends on:** Task 5
- **Description:** `evals/README.md` (how to run, flags and why, cost as measured, by hand only, the Claude Code version tested, what the suite leaves untested, how to add a case); `evals/results/` in `.gitignore`; a rule in repo-root `AGENTS.md` asking a PR that changes a skill or an agent to report the affected cases before and after; `evals/` in the structure trees of `PATTERNS.md`, `ARCHITECTURE.md` and the READMEs; the release gate.
- **Approach:** Plugin 6.12.0 → 6.13.0 in `plugin.json`, both marketplace fields and `.spades/version`; a CHANGELOG entry; skills bumped only if Task 5 edited one.
- **Tests:** `git check-ignore` reports `evals/results/`; the four version values match; the CI `lint` workflow passes on the PR.

## Delivery Sequence

1. Task 1 (complete)
2. Task 2 (depends on Task 1)
3. Tasks 3 and 4 (parallel, both depend on Task 2)
4. Task 5 (depends on Tasks 3 and 4)
5. Task 6 (depends on Task 5)

## Testing & Verification

The suite is its own test: the documented `claude plugin eval
plugins/spades --scaffold` command exits 0 on the delivery branch, and
its JSON result shows every included case passing each run. Each
acceptance criterion of the Scope maps to a check an agent can run: the
directory and case count, one deterministic grader per case and
`focus: trace` on every `llm` grader (read from the case files),
`git check-ignore` on the results directory, the README's contents,
the repo-root `AGENTS.md` rule, and the four version values. The `lint`
workflow on the PR covers the frontmatter and example lints.

## Audit Trail

<!-- Appended by /spades:approve, /spades:deliver, /spades:evaluate,
     /spades:ship, /spades:close. -->

- 2026-12-18: Loop — paused at stage 2: the Plan changes the architecture (a behavioural eval suite as test tooling, with bash scaffold scripts under `evals/`; edits to `PATTERNS.md` and `ARCHITECTURE.md`); checks 2–6 pass.
- 2026-12-18: Approved by human — routing: ai. Notes: architecture change accepted: a behavioural eval suite as test tooling under `evals/`, with bash scaffold scripts run only by `claude plugin eval --scaffold`, recorded in `PATTERNS.md` and `ARCHITECTURE.md`. Carry into delivery: if a scaffold script cannot read a per-case `EVAL_` variable, each case calls the shared script through a wrapper with an argument; `--tag` selects cases to include, so a known-failing case is kept out by tagging the passing ones.
- 2026-12-18: Deliver phase started — routing: ai, branch: chore/behavioural-evals-for-skills.
- 2026-12-18: Task 1 spike result (Claude Code 2.1.352): a scaffold script runs in the agent's working directory, must sit inside its case directory, sees its real path through `BASH_SOURCE`, and receives no frontmatter `env`; plugin agents dispatch (`spades:review-diff` answered); a fixture `AGENTS.md`, a fixture `CLAUDE.md` and a `context.add_dirs` `CLAUDE.md` are all absent from the agent's context; `append_system_prompt` is the only mechanism that put the rules there.
- 2026-12-18: Loop — paused at stage 3: the Plan's stop condition is met — only `append_system_prompt` loads the consumer rules, which is not the route a consumer repo uses; the human decides how the Scope proceeds.
- 2026-12-18: Plan revised after the human chose skills-only evals at the Deliver pause: the control case and the rules-dependent routing cases are replaced by four skill gate cases, and the fixture carries no consumer block. Re-approved by AI (/spades:loop) — 6/6 checks clean; the architecture change is the one the human accepted. Routing: ai.
- 2026-12-18: Deviation — Task 5 found a defect in `/spades:quick`: on a failed gate it handed to `/spades:scope` without the reason reaching the human in two runs of three. Fixed in this Scope as a wording change (quick 2.8.1); no Lead raised and no case left out of the documented command.
- 2026-12-18: Deliver phase complete — routing: ai. Tasks completed: 6. Commits: 35a8382, 4bead91, 9254e3a.
- 2026-12-18: Plan ready for evaluation — routing: ai.
- 2026-12-18: Deviation — the fixture carries no `.spades/version` (Task 2 listed one): no case reads it, and a pinned version would need a bump with every release. Its scripts sit under `src/`, since `ARCHITECTURE.md` rules out a `bin/` directory in the plugin tree.
- 2026-12-18: Evaluation started — routing: ai.
- 2026-12-18: Verification plan agreed:
    - C1: AI (`claude plugin eval plugins/spades --scaffold --no-publish --ablation none` from the repo root) — PASS (exit 0 at 9254e3a; 15/15 runs, 67 s, $3.30; HEAD 4e7f0ae differs only in `evals/README.md`)
    - C2: AI (list the case directories and read each `prompt.md` description against the five rules) — PASS (five case directories, one per rule named in the criterion)
    - C3: AI (read `evals/README.md` § What the suite covers) — PASS (`evals/README.md` § What the suite covers)
    - C4: AI (read every grader's `type:` and each `llm` grader's `focus:`) — PASS (each case has a `regex` or `tool_used` grader; all five `llm` graders set `focus: trace`)
    - C5: AI (per-run scores in the C1 run's JSON result) — PASS (every run scored 1 in the C1 result; the `quick` defect the case exposed is fixed in 4bead91)
    - C6: AI (`git check-ignore` on `evals/results/`; read `evals/README.md` for the command, cost and by-hand statement) — PASS (`.gitignore:57` matches `evals/results/`; README gives the command, $3.33 / 66 s, and "runs by hand")
    - C7: AI (read repo-root `AGENTS.md` § Behavioural evals) — PASS (repo-root `AGENTS.md` § Behavioural evals)
    - C8: AI (the four plugin version values, the `quick` skill version, `agents_version`, the CHANGELOG entry) — PASS (6.13.0 in all four places; quick 2.8.0 → 2.8.1; agents_version unchanged at 3.6.1; CHANGELOG `[6.13.0]`)
    - Q1: AI (`scripts/lint/run-all.sh` in a `node:22` container, worktree mounted read-only) — PASS ("All 6 lint checks passed"; scm-snippets 52/52)
    - Q2: AI (`skillspector scan` on `skills/quick/`, static against main and with the LLM analysers) — PASS (static findings identical to main; with LLM analysers 0/100, no security issues)
    - QR: AI (`review-diff`, subagent-dispatch, 10365ec..4e7f0ae) — PARTIAL (1 important, 3 nit, 1 pre-existing — important: repo-root `AGENTS.md:65` adds a duty to write a new eval case, beyond criterion 7 and Task 6)
- 2026-12-18: Verification plan APPROVED by AI (/spades:loop).
- 2026-12-18: Evaluation — verdict: PARTIAL. Evaluated revision: 4e7f0ae4ea5c12066ee8a737000146b7d81fb599. Notes: all eight acceptance criteria, the lints and the skill scan pass; the diff review found one sentence in repo-root `AGENTS.md` that goes beyond the approved intent, plus three nits (the quick-to-scope hand-off is declared on quick's side only; `README.md` restates the maintainer rule; `PATTERNS.md` records the eval tooling only in its tree).
- 2026-12-18: Loop — rework 1/2 after PARTIAL: repo-root `AGENTS.md` § Behavioural evals carries an unapproved duty to add cases.
- 2026-12-18: Deliver phase complete — routing: ai. Tasks completed: 6. Commits: 4e7f0ae, c2c83df.
- 2026-12-18: Plan ready for evaluation — routing: ai.
- 2026-12-18: Evaluation started — routing: ai.
- 2026-12-18: Verification plan agreed:
    - C1: AI (`claude plugin eval plugins/spades --scaffold --no-publish --ablation none` from the repo root) — PASS (exit 0 at 9254e3a; 15/15 runs, 67 s, $3.30; no file under `evals/` but its README, and no skill or agent, changed up to c2c83df)
    - C2: AI (list the case directories and read each `prompt.md` description against the five rules) — PASS (five case directories, one per rule named in the criterion)
    - C3: AI (read `evals/README.md` § What the suite covers) — PASS (`evals/README.md` § What the suite covers)
    - C4: AI (read every grader's `type:` and each `llm` grader's `focus:`) — PASS (each case has a `regex` or `tool_used` grader; all five `llm` graders set `focus: trace`)
    - C5: AI (per-run scores in the C1 run's JSON result) — PASS (every run scored 1 in the C1 result)
    - C6: AI (`git check-ignore` on `evals/results/`; read `evals/README.md` for the command, cost and by-hand statement) — PASS (`.gitignore:57` matches `evals/results/`; README gives the command, $3.33 / 66 s, and "runs by hand")
    - C7: AI (read repo-root `AGENTS.md` § Behavioural evals) — PASS (repo-root `AGENTS.md:58-65` asks for the affected cases before and after, and nothing more)
    - C8: AI (the four plugin version values, the `quick` skill version, `agents_version`, the CHANGELOG entry) — PASS (6.13.0 in all four places; quick 2.8.0 → 2.8.1; agents_version unchanged at 3.6.1; CHANGELOG `[6.13.0]`)
    - Q1: AI (`scripts/lint/run-all.sh` in a `node:22` container, worktree mounted read-only) — PASS ("All 6 lint checks passed" at c2c83df)
    - Q2: AI (`skillspector scan` on `skills/quick/`, static against main and with the LLM analysers) — PASS (static findings identical to main; with LLM analysers 0/100, no security issues; `skills/quick/` unchanged since the scan)
    - QR: AI (`review-diff`, subagent-dispatch, 4e7f0ae..c2c83df) — PASS (0 important, 1 nit, 1 pre-existing; the earlier important finding is verified fixed. Nit: the quick-to-scope reason line is declared in `skills/quick/SKILL.md` only)
- 2026-12-18: Verification plan APPROVED by AI (/spades:loop).
- 2026-12-18: Leads checked — source: evaluate; result: L-manifest-descriptions-stale-inventory-gN5R. For the PARTIAL verdict at 4e7f0ae: the diff review's pre-existing finding (stale skill and agent counts in the plugin and marketplace descriptions) captured as a new Lead, observation key `evaluate:P-behavioural-eval-suite-bWOU:4e7f0ae:QR:stale-manifest-descriptions`, mirrored to GitHub issue #136 (verified); the record is uncommitted in the delivery worktree for the next commit.
- 2026-12-18: Evaluation — verdict: PASS. Evaluated revision: c2c83df79c5a9f9d84721cb7ad226d6d88ad1919. Notes: all eight acceptance criteria hold, the suite passes 15 runs of 15, the lints pass and the re-review verified the rework with no important finding. One nit stays open for the human: the reason line `/spades:quick` passes to `/spades:scope` is declared on quick's side only.
- 2026-12-18: Loop — evaluate sign-off: AI (all 11 rows AI-verified).
- 2026-12-18: Leads checked — source: evaluate; result: L-manifest-descriptions-stale-inventory-gN5R. For the PASS verdict at c2c83df: the same pre-existing finding, already recorded under its original observation key; no sighting added, issue #136 read back open, nothing pending but this record's commit.
- 2026-12-18: Ship phase started — deliverable_type: code.
- 2026-12-18: PR opened: https://github.com/ChrisFmlyc/spades/pull/137.
- 2026-12-18: Loop — bot review clean on https://github.com/ChrisFmlyc/spades/pull/137 (2 rounds).
- 2026-12-18: Loop — post-evaluation re-check at c65c992: 5 commit(s) since c2c83df; C1 PASS (15/15 runs, exit 0, $2.82), C4 PASS (every case keeps a `regex` or `tool_used` grader; all five `llm` graders set `focus: trace`), C5 PASS (every run scored 1), C8 PASS (CHANGELOG `[6.13.0]` now carries `Skills bumped: quick 2.8.0 → 2.8.1`), Q1 PASS ("All 6 lint checks passed"), QR PASS (`review-diff`, subagent-dispatch, c2c83df..c65c992: 0 findings).
- 2026-12-18: Loop — paused at stage 8: the permission check refused the squash-merge of PR #137 at c65c992; every pre-merge assertion holds.
- 2026-12-18: Loop — ship PR squash-merged: 5ff3fc2f5e765b3d29c42bbfbb7c75d47d313910 (the human ran the merge).
- 2026-12-18: Loop — deploy: not configured.
- 2026-12-18: Loop — learning captured: plugins/spades/.spades/learnings/2026-12-18-eval-harness-loads-no-fixture-instructions.md.
- 2026-12-18: Shipped (github). PR: https://github.com/ChrisFmlyc/spades/pull/137. Merge: 5ff3fc2f5e765b3d29c42bbfbb7c75d47d313910. Merged by: ChrisFmlyc.
- 2026-12-18: Loop — FINISHED.
