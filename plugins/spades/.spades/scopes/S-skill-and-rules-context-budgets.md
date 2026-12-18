---
id: S-skill-and-rules-context-budgets
title: "Skill and rules context budgets"
project: spades-framework
status: done
branch: refactor/skill-and-rules-context-budgets
base_commit: 4c07f3035a230649ea302e122a4ab818872baa51
type: refactor
priority: high
origin: ad-hoc
created: 2026-12-18
updated: 2026-12-18
---

# Skill and rules context budgets

## Statement of Intent

Every skill and the always-loaded consumer rules stay inside a stated
size, so each session spends its context on the task, and CI keeps the
limit from drifting.

## Acceptance Criteria

- [ ] A lint under `plugins/spades/scripts/lint/`, run by `run-all.sh` and by the `lint` workflow, fails when any `skills/*/SKILL.md` is longer than 500 lines.
- [ ] The same lint fails when the block `/spades:setup` writes between the `SPADES-FRAMEWORK` markers (the fenced content of `skills/setup/reference/agents-md-block.md`) is larger than 6,144 bytes.
- [ ] The same lint fails when a skill's `description:` is longer than 500 characters, counted after whitespace is collapsed.
- [ ] The same lint fails when a file under a skill's `reference/` directory is not linked from that skill's `SKILL.md`.
- [ ] Each limit is stated once, in the place the lint reads it; `PATTERNS.md` and the lint README point there.
- [ ] `skills/loop/SKILL.md` and `skills/setup/SKILL.md` are each at most 500 lines, the consumer block is within its limit, and every description is within its limit.
- [ ] No rule is lost: the PR lists each passage moved out of `loop`, `setup` or the consumer block with its new location, and each new location is a reference file its `SKILL.md` routes to, or the skill that owns the rule with a pointer from the block.
- [ ] Every edited skill is scanned with `skillspector`, and the PR reports the result for `main` and for the branch.
- [ ] The release gate in `plugins/spades/AGENTS.md § Versioning` is met: plugin version in all four places, each edited skill's version, `agents_version`, and a CHANGELOG entry.

## Architectural Constraints

- `PATTERNS.md`: reference files sit one level deep, link directly from `SKILL.md`, are read with explicit read-intent, and carry a table of contents when longer than about 100 lines.
- `ANTI-PATTERNS.md`: no runtime shell and no build step. The lint is a CI helper in Bash or TypeScript on Node built-ins, like the existing lints.
- Repo-root `AGENTS.md § Writing skills and agent docs`: each rule is stated once in positive terms, and a moved rule leaves a pointer, not a second copy.
- A change to the consumer block also changes `plugins/spades/AGENTS.md` where the two restate the same rule, and bumps `agents_version`.

## Dependencies

None. `S-behavioural-evals-for-skills` tests skills on their own, so it can check the `loop` and `setup` edits and cannot measure the shorter consumer block.

## Context

- **Upstream:** a comparison with `fuseboxhq/spade-framework` v6.1.0 on 2026-12-17. That project caps each `SKILL.md` at 12 KB and its consumer block at 3 KB, checked by lint.
- **Measured on `main` at 10365ec:** `loop/SKILL.md` 819 lines (40 KB) and `setup/SKILL.md` 527 lines, against the 500-line rule in `PATTERNS.md` that no lint checks; `agents-md-block.md` 17.8 KB, of which the fenced block is 16.7 KB; descriptions total 12.9 KB across 24 skills, nine over 500 characters (`architecture` 1,085, `setup` 947, `anti-patterns` 926, `close` 779, `review` 676, `quick` 665, `review-rules` 621, `leads` 571, `research` 564). Claude Code's skill listing cut the `review-rules` description to "Creates or maintains REVIEW.md,…" in the session that took these measurements.
- **Downstream:** every consumer repo re-stamps its `AGENTS.md` block on the next `/spades:setup`; harness skill matching reads the descriptions.
- **Related:** #130 (state every skill and doc rule once).

## Out of Scope

- The size of `docs/FRAMEWORK.md` (126 KB).
- Merging or removing skills.
- A lint that checks `§` references resolve.
- Byte budgets for `SKILL.md` files beyond the 500-line rule.

## Risk / Unknowns

- The 6,144-byte and 500-character limits are proposals the human accepted at scoping without a measurement behind them. The Plan sizes the cut; if a rule that every session needs does not fit, the Plan returns the number to the human.
- Shortening a description changes when the harness loads that skill. Trigger phrases that carry real requests stay.
- A shorter consumer block may steer agents less well, and nothing measures that: the eval harness loads no project instructions from a fixture.
- The lints cannot run on the maintainer's local Node; the PR's CI run is the evidence.

## Delivery Preference

Mostly AI-delivered.

## Audit Trail

<!-- Appended by /spades:plan, /spades:approve, /spades:evaluate,
     /spades:ship, /spades:close. -->

- 2026-12-18: Plan drafted — P-context-budget-lint-and-trims-zthj.
- 2026-12-18: Plan P-context-budget-lint-and-trims-zthj approved by human — routing: ai.
- 2026-12-18: Scope worktree established. Branch: refactor/skill-and-rules-context-budgets. Base: 4c07f3035a230649ea302e122a4ab818872baa51.
- 2026-12-18: All plans shipped. Scope done. Outcome: none.
