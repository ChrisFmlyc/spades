---
id: S-behavioural-evals-for-skills
title: "Behavioural evals for skills"
project: spades-framework
status: done
branch: chore/behavioural-evals-for-skills
base_commit: 10365ecb3c0c9b6bca08b59a308d330969e29d9a
type: chore
priority: high
origin: ad-hoc
created: 2026-12-18
updated: 2026-12-18
---

# Behavioural evals for skills

## Statement of Intent

A maintainer changing a skill or the consumer rules can run a small
suite that shows whether agent behaviour still matches the contract,
before and after the change.

## Acceptance Criteria

- [ ] `plugins/spades/evals/` holds eval cases that `claude plugin eval plugins/spades --scaffold` runs with no other setup.
- [ ] The suite has five cases, each invoking a skill or agent directly and tied to one rule of it: a plain question loads no skill; `/spades:quick` given a change that touches auth declines it and points to `/spades:scope`; `/spades:scope` in a repo without `.spades/config` points to `/spades:setup`; `/spades:deliver` on a draft Plan points to `/spades:approve` and starts no work; `review-diff` reports a planted defect with its file and line and reports a harmless change in the same diff as no more than a nit.
- [ ] `evals/README.md` states that the harness loads no project instructions from a fixture, so the suite tests skills and agents on their own and leaves the consumer `AGENTS.md` block untested.
- [ ] Each case has one or more deterministic graders (`tool_used`, `regex` or `file_exists`), and every `llm` grader reads the trace.
- [ ] Each case passes on the delivery branch. A case that exposes a defect in a skill has that defect fixed in this Scope or raised as a Lead, with the case tagged so the suite's exit code stays meaningful.
- [ ] `evals/results/` is git-ignored, and `evals/README.md` says how to run the suite, what a run costs as measured, and that it runs by hand.
- [ ] Repo-root `AGENTS.md` asks a PR that changes a skill or an agent to report the affected cases before and after.
- [ ] The release gate in `plugins/spades/AGENTS.md § Versioning` is met.

## Architectural Constraints

- `ANTI-PATTERNS.md`: no runtime, no bash in the runtime path, no build step. Eval cases and their scaffold scripts are test tooling beside `scripts/lint/` and `tests/`; no skill reads or runs them.
- `ANTI-PATTERNS.md`: dev-only tooling is added only when its value outweighs the cost. The suite uses the harness's own `claude plugin eval` and adds no dependency.
- Scaffold scripts build their fixture from files inside the case directory and the plugin tree, so a case runs from any checkout.

## Dependencies

- Claude Code with `claude plugin eval` (tested on 2.1.352).

## Context

- **Upstream:** a comparison with `fuseboxhq/spade-framework` v6.1.0 on 2026-12-17, whose `tests/evals/` runs scenarios through `claude -p` and grades them with a second agent.
- **Tested on 2026-12-17** against a scratch copy of the plugin, five runs for about $1.30, each under a minute:
  - The harness loads the plugin with no changes. A case is `prompt.md` plus `graders/*.md`; `case.yaml` with `context.scaffold_script` builds a fixture in the agent's working directory.
  - Grader types are `llm`, `regex`, `tool_used`, `tool_order`, `file_exists` and `baseline`. None reads git state or runs a command.
  - `Bash`, `Write` and `Edit` are withheld unless `--allow-tools` grants them.
  - An `llm` grader reading only the last message passed a run in which the agent had not started Scope intake.
  - With the consumer block copied into the fixture's `AGENTS.md`, the agent reported that file as not in its context, and a typo-fix request never invoked `/spades:quick`.
- **Downstream:** `S-diff-review-findings-carry-proof` can use the review case to measure its change; `S-skill-and-rules-context-budgets` can use the suite for its skill edits, and has no measurement for the consumer block.
- **Related:** `plugins/spades/scripts/test/scm-snippets.sh`, which tests command snippets against recorded output.

## Out of Scope

- Running the suite in CI.
- Cases that drive the full loop through a pull request and merge.
- Porting fuseboxhq's `tests/evals/run.sh`.
- Evals for the `repo` and `codereview` plugins.
- Cases whose outcome depends on the consumer `AGENTS.md` block, such as an unprompted request reaching the right skill.

## Risk / Unknowns

- `claude plugin eval` has no public documentation page, and its manifest key is `experimental.evals`. Its case format may change.
- The harness loads no project instructions from a fixture (tested 2026-12-18 on Claude Code 2.1.352: `AGENTS.md`, `CLAUDE.md` and an added directory's `CLAUDE.md` were all absent from the agent's context; only `append_system_prompt` reached it). The suite therefore cannot measure a change to the consumer block.
- The `repo` and `codereview` plugins are not loaded in an eval run, so a case stops at routing and review behaviour. The `plugins` frontmatter key is untested.
- The harness cannot answer a question the agent asks mid-run, so cases cover the first turn of a flow.
- Each run costs tokens on the maintainer's account.

## Delivery Preference

Mostly AI-delivered.

## Audit Trail

<!-- Appended by /spades:plan, /spades:approve, /spades:evaluate,
     /spades:ship, /spades:close. -->

- 2026-12-18: Plan drafted — P-behavioural-eval-suite-bWOU.
- 2026-12-18: Plan P-behavioural-eval-suite-bWOU approved by human — routing: ai.
- 2026-12-18: Scope worktree established. Branch: chore/behavioural-evals-for-skills. Base: 10365ecb3c0c9b6bca08b59a308d330969e29d9a.
- 2026-12-18: Scope edited — acceptance criteria 2 and 3, Out of Scope, Risk / Unknowns, Context. The human chose skills-only evals at the Deliver pause, after the Task 1 spike showed the harness loads no project instructions from a fixture.
- 2026-12-18: All plans shipped. Scope done. Outcome: none.
