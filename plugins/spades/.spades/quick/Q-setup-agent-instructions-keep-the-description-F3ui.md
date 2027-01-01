---
id: Q-setup-agent-instructions-keep-the-description-F3ui
id_suffix: F3ui
project: spades-framework
title: "Setup's agent instructions keep the whole description, tidied"
type: tweak
status: shipped
pr_url: https://github.com/ChrisFmlyc/spades/pull/189
branch: feat/agent-instructions-keep-description
bookkeeping_branches: [chore/ship-setup-agent-instructions-keep-the-description]
delivery: ai
created: 2027-01-01
updated: 2027-01-01
---

# Setup's agent instructions keep the whole description, tidied

## What
`/spades:setup` Step 7 records everything the human says about their agents, tidied into short instructions, including the environment they name (T3 Code, Orca, Claude Code) and how work is handed out.

## Why
The human asked for it on 2027-01-01: the step exists to remind people to describe their setup and to put a clean version of what they said into the `AGENTS.md` block, so a named environment stays in it. The draft kept only model, role and settings and sent the rest to the human's own part of `AGENTS.md` with a note.

## Change
`skills/setup/reference/agent-instructions.md` § 3 makes the draft the whole description apart from a key, token or password: one full sentence per instruction in the human's words, keeping every name they gave, each naming its environment where the description gives different environments different instructions. § 2's question asks for the environment and for how work is handed out. § 5's lead-in says the instructions say how agents are used in the project and each holds wherever it applies, and § 1 knows the lead-in by its first sentence. `docs/FRAMEWORK.md § Model and settings` lists what the record holds and says a session follows each instruction as it follows any instruction in `AGENTS.md`, one that says where it holds being for the sessions running there. `skills/setup/SKILL.md` Step 7 names the same parts. Setup 4.22.0 → 4.23.0, plugin 6.22.1 → 6.23.0.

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
- 2027-01-01: Quick-path opened. Type: tweak. Branch: feat/agent-instructions-keep-description. Delivery: ai. Diff review: 0 important, 2 nit, 0 pre-existing, 1 unconfirmed (5faac66..the item's commit before this review record, second review); first review 3 important, 3 nit, 0 pre-existing, 1 unconfirmed; F1 fixed: the item's commit; F2 fixed: the item's commit; F3 fixed: the item's commit; F5 and F6 nits taken: the item's commit; F4 nit answered: the tool rule it named is gone with F2's fix and the README is as on `main`; F7 and F8 nits left as they are.
    - U1 unconfirmed (first review) `plugins/spades/docs/FRAMEWORK.md:2538-2568`, `:2601-2620`, `plugins/spades/.spades/leads/L-delegated-child-narrowest-mode-waits-on-approval-Z4Xk.md:19-30` a hand-out tool on record might send every sub-agent through it, the fan-out's small file and Linear workers included — the sentence it read is as on `main` in the item's commit
    - U2 unconfirmed (second review) `plugins/spades/skills/setup/reference/agent-instructions.md:68-77`, `:86-103`, `plugins/spades/docs/FRAMEWORK.md:2582-2584` when a description conditions several sentences on one environment, a later bullet may lose the condition and read as holding everywhere
    - F7 nit `plugins/spades/skills/setup/reference/agent-instructions.md:28` a sentence a person adds inside the lead-in paragraph is replaced on the next run without the differ question — left: text inside the markers is setup's to replace
    - F8 nit `plugins/spades/skills/setup/reference/agent-instructions.md:68` an instruction about a bundled agent's brief or tools is recorded although the agent's definition stands, and the human is not told — left
- 2027-01-01: Checks on the item's commit: lints pass (`lint-plugin-version` all five at 6.23.0, scm-snippets 52/0, `lint-pane` holds); `claude plugin validate` passes and `claude plugin test` 144 pass, 0 fail; skillspector on `skills/setup/` static 8/100 with 1 finding (`main` the same), full 15/100 with 3 findings, all in `reference/agents-md-block.md` and `reference/backend-migration.md`, which this item leaves as they are. No eval case runs setup's Step 7. One practice run of § 2 to § 4 by a fresh-context agent on three descriptions: a named environment and a hand-out tool stayed in the draft, two environments each kept their own instruction, and a key was left out with a note.
- 2027-01-01: § 1's first-sentence test for the lead-in settles L-agents-lead-in-reword-reads-as-section-edit-amXF (issue #185).
- 2027-01-01: PR opened: https://github.com/ChrisFmlyc/spades/pull/189.
- 2027-01-01: Bot review on the PR: one round, two findings from CodeRabbit, both fixed (9db6fea a sub-agent's model comes only from the instructions that are for the session; c1ea01c the note beside the draft names an instruction that a bundled agent's `tools:` line overrides). Lints pass on c1ea01c and the static skillspector scan is as on `main`.
- 2027-01-01: Check after the merge: a fresh-context agent read § 1 on a section written with the 6.22 lead-in and found the record and the section agreeing. It noted that "the paragraph that opens with § 5's first sentence" can be read as the first sentence of § 5 itself, so L-agents-lead-in-reword-reads-as-section-edit-amXF stays open for a follow-up that names the lead-in's sentence.
- 2027-01-01: Shipped (github). PR: https://github.com/ChrisFmlyc/spades/pull/189. Merge: 97c65e5880040a0a5ab30eaaae5cff27bbe0602c. Merged by: ChrisFmlyc.
