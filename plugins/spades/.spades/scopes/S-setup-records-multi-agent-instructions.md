---
id: S-setup-records-multi-agent-instructions
title: "Setup records multi-agent instructions"
project: spades-framework
status: done
branch: feat/setup-records-multi-agent-instructions
base_commit: b4f81398f99bbba950c75c6c617f960504a3b610
documentation_branch: docs/multi-agent-setup-scope
bookkeeping_branches: [chore/close-setup-records-multi-agent-instructions]
type: feature
priority: high
origin: ad-hoc
created: 2026-12-31
updated: 2027-01-01
---

# Setup records multi-agent instructions

## Statement of Intent

A person who works in an agent development environment such as T3 Code, where one model orchestrates and hands work to others, tells SPADES once which models to use and how. `/spades:setup` asks, writes the answer into the repository's `AGENTS.md`, and every later session follows it without being told again.

## Acceptance Criteria

- [ ] **Setup asks one yes/no question.** `/spades:setup` asks whether the repository is worked on in a multi-agent environment, through the harness's question tool, alongside its other choices. Decided by a rehearsal of setup in a throwaway repository.
- [ ] **"No" changes nothing.** After a "no", `AGENTS.md` and `.spades/config` are byte-for-byte what setup writes today. Decided by a diff between a "no" run and a run of setup from `main`.
- [ ] **"Yes" asks, drafts, shows, then writes.** Setup asks the person to describe which agents they use and how. It turns the answer into short instructions that hold only what the person said: which model orchestrates, and which model and setting each sub-agent runs on. It shows the exact text and its size, and writes it under its own heading in the SPADES block of `AGENTS.md` once the person confirms. Decided by a rehearsal with the answer "Claude Opus 5.6 orchestrates; every sub-agent runs on Astra 6.3 at high effort": the written text names both models and the setting, and nothing else.
- [ ] **A re-run keeps them.** Re-running setup leaves the recorded instructions word for word, shows them, and offers keep, change or remove. Remove gives the same files as a "no". Decided by a rehearsal of all three.
- [ ] **Sub-agents follow them.** The rules say that the recorded instructions decide the model and settings of every sub-agent a session starts. This includes the six bundled SPADES agents, which run on Opus when nothing is recorded. Where the harness cannot start the named model, the session uses a model it has and tells the person once. Decided by one run in T3 Code where `/spades:review` starts its panel on the recorded model, and one run in plain Claude Code that reports the model as unavailable and carries on.
- [ ] **The fixed block stays inside its limit.** The block's fixed text passes `lint-context-budgets.sh`. A repository that answered "no" carries no extra bytes. Decided by the lint and the diff from the second criterion.
- [ ] **One rule, stated once.** `docs/FRAMEWORK.md § Sub-agent Dispatch` holds the rule, and the setup skill, `AGENTS.md` and `agents-md-block.md` point to it. Decided by a search of the plugin, all lints, a skillspector scan of the setup skill before and after, the evals before and after, and the release gate with the versions bumped.

## Architectural Constraints

- `AGENTS.md` is the only agent file SPADES maintains, and setup leaves everything outside its markers untouched.
- The person's description is free text, so it is drafted, shown and confirmed before it is written (`docs/FRAMEWORK.md § Asking the Human`).
- The shipped skill names no model as a default. Every model name in a consumer repository comes from the person.
- Setup behaves the same in Claude Code and Codex.
- A change to the block's fixed text bumps `agents_version`. A new `.spades/config` key is added to `docs/FRAMEWORK.md § .spades/config schema` and `skills/setup/reference/config-file.md`.

## Dependencies

None.

## Context

- **Upstream:** setup Steps 1 to 7 (the choices and their confirmation), Step 9 (`.spades/config`) and Step 14 (the `AGENTS.md` block); `skills/setup/reference/agents-md-block.md`.
- **Downstream:** every repository that uses SPADES sees the question on its next setup run. Skills that start sub-agents read the recorded instructions.
- **Related:** the block is at 6,142 of its 6,144 bytes. Cutting it to a smaller size was discussed on 2026-12-31 and is separate work.
- **Evidence:**
  - Step 14 replaces everything between the markers with the template on every run, so text added by hand there is lost on a re-run.
  - `agents/researcher.md`, the four `agents/review-*` personas and `agents/review-diff.md` each set `model: opus`.
  - `docs/FRAMEWORK.md § Sub-agent Dispatch → Spawning` tells skills to start sub-agents with Claude Code's `Agent` tool and says nothing about which model.
- **Sources:** the request made in conversation on 2026-12-31: setup asks "Is this a multi-agent environment?"; on yes it asks the person to describe the agents and how to use them, for example Claude Opus 5.6 as orchestrator and Astra 6.3 for every sub-agent at a given setting, and adds that to the `AGENTS.md` block; on no it skips.

## Out of Scope

- Cutting the block's fixed text or lowering its byte limit.
- Giving a harness the ability to start another provider's model. SPADES records the instruction; the harness carries it out.
- Checking that a model name the person gives exists.
- Different models for different phases or skills, beyond what the person writes in their own words.
- Detecting a multi-agent environment without asking.
- Nested or user-level `AGENTS.md` files.
- The `spades-anywhere` plugin.

## Risk / Unknowns

- Whether a caller can override a bundled agent's `model: opus` differs between Claude Code, Codex and T3 Code. The Plan checks each and decides whether the pin stays in the agent files.
- `AGENTS.md` is committed and read by every harness, including ones that cannot start the named model, so the wording for that case has to be clear.
- The person's text is committed. Setup shows it first so that a key or account name is caught before it is written.
- The recorded text loads in every session, on top of a block that is already at its limit.

## Delivery Preference

Mostly AI-delivered. The person runs or watches the two live runs in the fifth criterion.

## Audit Trail

<!-- Appended by /spades:plan, /spades:approve, /spades:evaluate,
     /spades:ship, /spades:close. -->

- 2026-12-31: Plan drafted — P-multi-agent-instructions-in-setup-mpE2.
- 2026-12-31: Plan P-multi-agent-instructions-in-setup-mpE2 approved by AI (/spades:loop) — routing: ai.
- 2026-12-31: Scope worktree established. Branch: feat/setup-records-multi-agent-instructions. Base: b4f81398f99bbba950c75c6c617f960504a3b610.
- 2026-12-31: Records carried over from docs/multi-agent-setup-scope: .spades/scopes/S-setup-records-multi-agent-instructions.md 8a87e05527eef9f71d7cad5d67abc4f476384b31, .spades/plans/P-multi-agent-instructions-in-setup-mpE2.md ff9e0a1ef41ac192a4f04f3f00f87feaad9249bb.
- 2027-01-01: Records carried over from feat/setup-records-multi-agent-instructions: .spades/plans/P-multi-agent-instructions-in-setup-mpE2.md b4c8b6228d81d41ea49a96cb999ee9170d875498, .spades/leads/L-delegated-child-narrowest-mode-waits-on-approval-Z4Xk.md 3b31c21939466d789d29d5934de20cda72edc0a0, .spades/learnings/2027-01-01-a-check-through-a-delegation-tool-names-what-it-reads-unattended.md 09609ed3f3a7703e822a24298fe253d3373f65ef.
- 2027-01-01: All plans shipped. Scope done. Outcome: none.
