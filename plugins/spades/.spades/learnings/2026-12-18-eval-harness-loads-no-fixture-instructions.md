---
title: The plugin eval harness loads no project instructions from a fixture, so evals test skills and agents on their own
area: plan
tags: [evals, claude-plugin-eval, fixture, agents-md, testing, spike]
created: 2026-12-18
status: active
public_safe: true
scope_ref: S-behavioural-evals-for-skills
plan_ref: P-behavioural-eval-suite-bWOU
---

## What we learned

`claude plugin eval` runs each case's test agent in a fixture directory
without loading that directory's project instructions. On Claude Code
2.1.352 a fixture `AGENTS.md`, a fixture `CLAUDE.md`, a `CLAUDE.md` that
imports `AGENTS.md`, and a `CLAUDE.md` in a `context.add_dirs` directory
all failed to reach the agent; text set with `append_system_prompt` in the
case's `prompt.md` did reach it. The first Plan assumed the fixture's rules
would load and planned routing cases on that assumption. A spike disproved
it mid-delivery, and the Plan was revised to test skills and agents on
their own. The spike found three more harness facts:

- A slash command in a prompt is expanded in place, so the `Skill` tool
  records only the skills that one hands on to.
- A scaffold script sits inside its case directory (a `..` path is
  refused), runs in the test agent's working directory, and receives none
  of the case's frontmatter `env`.
- `tool_used` matches `input_match` as a regex against the JSON-encoded
  tool input, and asserting "never called" takes `min: 0` with `max: 0`.

## Why it matters for future work

A Plan that depends on how an external harness loads context starts with a
spike task that proves the loading, before any task builds on it. A Plan
that changes the consumer `AGENTS.md` block
(`skills/setup/reference/agents-md-block.md`) names another way to check
its effect, because this suite cannot see that block; routing of a request
that names no skill is outside the suite for the same reason
(`evals/README.md` § What the suite covers). A case that asserts a skill
was loaded checks the skill it hands on to, or the reply text, since the
skill named in the prompt leaves no `Skill` call.

## Audit Trail

- 2026-12-18: Captured by AI (/spades:loop) at Stage 10 of P-behavioural-eval-suite-bWOU; public-safe. Leads handoff receipt (worker-leads, revision c65c992): learn:bWOU:skill-arguments-replace-shell-positionals captured as L-skill-args-rewrite-shell-positionals-SZA9 (GitHub #139 verified); learn:bWOU:quick-scope-reason-line-one-sided captured as L-quick-scope-reason-line-one-sided-7FXW (GitHub #138 verified); learn:bWOU:lint-scripts-need-node-with-typescript matched L-lint-wrappers-need-node-type-stripping-xU3s (sighting 2, comment on GitHub #118 verified); learn:bWOU:consumer-agents-block-untested-by-evals and learn:bWOU:planted-diff-stale-index-lines on-scope; learn:bWOU:permission-check-refused-loop-merge designed behaviour (Pause 15). Records uncommitted in the delivery worktree for /spades:close to carry.
