---
id: P-multi-agent-instructions-in-setup-mpE2
id_suffix: mpE2
scope: S-setup-records-multi-agent-instructions
title: "Multi-agent instructions in setup"
depends_on: []
status: shipped
delivery: ai
evaluation: ai
deliverable_type: code
created: 2026-12-31
updated: 2027-01-01
---

# Multi-agent instructions in setup

## Technical Approach

**How the Scope reads.** `/spades:setup` gains one more choice: whether the repository is worked on in a multi-agent environment. "No" leaves the repository as setup leaves it today. "Yes" has setup ask for a description, draft short instructions from it, show them with their size, and write them under their own heading in the SPADES block of `AGENTS.md`. A re-run keeps them and offers keep, change or remove. The rules say those instructions decide the model and settings of every sub-agent, the six bundled agents included, with a stated fallback where the harness cannot start the named model. The Scope is decided by practice runs of setup, two live runs, the lints, skillspector, the evals and the release gate.

**Recorded in `.spades/config`, shown in `AGENTS.md`.** The confirmed instructions are a setup choice, so they are recorded in `.spades/config` under one new key, as every other setup choice is. The block step writes them into the consumer `AGENTS.md`, inside the SPADES markers, after the fixed block text, the same way it stamps `agents_version` from `.spades/version`. A re-run reads the current value from the config. A "no" or a "remove" writes no key. Fixed by `PATTERNS.md § Data Patterns` (`.spades/config` holds the choices, with its schema in `docs/FRAMEWORK.md`) and `§ Code Patterns → Idempotent writes`.

**The fixed block text does not change.** The fenced content of `skills/setup/reference/agents-md-block.md` stays as it is, at 6,142 of 6,144 bytes. The section setup writes on a "yes" carries its own short lead-in, so a session can follow it before any skill loads. Its template sits in a new reference file of the setup skill, linked from `SKILL.md`. Fixed by the Scope's sixth criterion and by `PATTERNS.md` (templates live in the producing skill's directory, reference files one level deep).

**The rule is stated once.** `docs/FRAMEWORK.md § Sub-agent Dispatch` gains the statement of which model and settings a sub-agent runs on. Every other place that answers that question today points to it or already agrees with it:

| Place | What it says today | After this Plan |
|---|---|---|
| `agents/*.md` frontmatter, six files | `model: opus` | The default when nothing is recorded; Task 1 decides whether the line stays |
| `docs/FRAMEWORK.md § Sub-agent Dispatch → Spawning` | Start sub-agents with the `Agent` tool; no model named | Points to the new statement |
| `AGENTS.md § Sub-agent Fan-Out` | Points to the framework section | Covers the model through that same pointer |
| `AGENTS.md` skills table, `README.md` skills table | `/spades:research` uses "an isolated Opus subagent" | Describes the sub-agent without naming a model |
| `skills/setup/SKILL.md` and its reference files | Nothing | The choice, the draft, the write, the re-run |
| `docs/FRAMEWORK.md § .spades/config schema` | No key for it | The new key and what it holds |

**Files are written as finished files.** Each skill and document this Plan touches is rewritten as it would read if written from nothing with this behaviour in it: the choice sits among setup's other choices, summaries and tables include it, and each rule is stated once in positive terms. Fixed by the repository's `AGENTS.md § Writing skills and agent docs`.

## Risks & Assumptions

- **Two criteria pull against each other.** The second criterion asks that a "no" leaves `AGENTS.md` byte-for-byte as setup writes it today. The seventh asks that `AGENTS.md` and `agents-md-block.md` point to the rule, and any change to either file bumps `agents_version`, which is stamped in the marker line. The Plan follows the seventh: after a "no", the block between the markers and `.spades/config` are identical to today's, and the marker line differs only in its version stamp. Evaluate reports this beside the second criterion.
- **Setup's steps are renumbered.** The new choice sits before "Diff and confirm", so every later step moves up by one. Four reference files and several documents cite those numbers. Task 3 checks every citation with a script.
- **`skills/setup/SKILL.md` is at 470 of 500 lines** and its description is at 497 of 500 characters. The step's flow goes in the reference file, and the description is reworded inside its limit.
- **Harness behaviour is assumed until Task 1 proves it.** Claude Code's `Agent` tool documents a `model` argument that takes precedence over an agent definition's `model`, and offers Claude models only. How Codex and T3 Code choose a sub-agent's model is not yet checked.
- **The eval suite cannot see setup or the consumer block**, so the practice runs in Task 4 carry the check. Running the suite on `main` and on the branch costs about $12 on the maintainer's Claude login (`evals/README.md § Cost`).
- **A hand edit to the section in `AGENTS.md`.** The config holds the recorded value and the block step writes the section from it. A setup run that finds the section's bullets differ from the record shows both and asks which stands, so the edit is either taken into the record or replaced by the human's choice.
- **The recorded text is committed and loads in every session.** Setup shows it and its size before writing.
- No conflict with `ARCHITECTURE.md`, `PATTERNS.md` or `ANTI-PATTERNS.md`. The Plan adds no dependency, no script in the runtime path and no vendor-specific agent file, and it edits none of those three documents.

## Prior Learnings Considered

- *The plugin eval harness loads no project instructions from a fixture, so evals test skills and agents on their own* (`2026-12-18-eval-harness-loads-no-fixture-instructions.md`) — Task 1 is a spike on how each harness picks a sub-agent's model, before any task builds on it. Task 4 and Task 5 check the consumer block by another route than the evals.
  Match reason: tags matched [agents-md, evals]
- *A skill the eval suite does not cover is planned with practice runs in throwaway repositories* (`2026-12-26-run-an-uncovered-skill-in-throwaway-repositories.md`) — Task 4 lists one repository per state, with the expected result written first and a script that checks it.
  Match reason: tags matched [skills, testing]
- *A mark that keeps work for the human is planned through the human gate and every routing that acts on it* (`2026-12-19-a-human-mark-is-planned-through-the-gate-and-every-routing.md`) — the Technical Approach lists each place that already answers "which model runs a sub-agent" and how the rule reaches it.
  Match reason: tags matched [contracts, verification]
- *Text one agent writes for others to read needs its trust rule planned for every reader, in one place they all load* (`2026-12-18-agent-written-text-needs-its-trust-rule-for-every-reader.md`) — the recorded instructions are read by every session, so the rule for them is stated once in `docs/FRAMEWORK.md § Sub-agent Dispatch`, and the section in `AGENTS.md` points to it.
  Match reason: tags matched [skills, contracts]
- *A byte-for-byte comparison proves moved text survived, and says nothing about a rewritten summary or about where pointers now lead* (`2026-12-18-byte-comparison-misses-conditions-and-pointers.md`) — Task 3 checks every step citation after the renumbering, and that the new reference file is linked from `SKILL.md` and names no other reference file.
  Match reason: tags matched [skills, agents-md]

## Tasks

### Task 1: How each harness picks a sub-agent's model
- **Posture:** spike
- **Effort:** brief
- **Depends on:** none
- **Description:** A written answer, for Claude Code, Codex and T3 Code, to three questions: how a session starts a sub-agent on a named model and setting, whether that overrides a bundled agent's `model: opus`, and what the session can do when the named model is not on offer. The answer decides whether the six `model: opus` lines stay and fixes the wording of the fallback.
- **Approach:** Open.
- **Tests:** Each answer cites its source: a tool's own description, a documentation page, or an observed run. The decision on the `model: opus` lines is one sentence with its reason. Both go in this Plan's audit trail.

### Task 2: The rule for which model runs a sub-agent
- **Posture:** specify-first
- **Effort:** moderate
- **Depends on:** Task 1
- **Description:** `docs/FRAMEWORK.md § Sub-agent Dispatch` states which model and settings a sub-agent runs on: the instructions recorded in the repository's `AGENTS.md`; with none recorded, a bundled agent's own definition and otherwise the session's model; and where the harness cannot start the named model, a model it has, with the person told once. It also says who writes the instructions and what they hold. Every place in the table above reads consistently with it. One sub-agent per resource, the dispatch modes and the failure rules stay as they are.
- **Approach:** The statement lives in `docs/FRAMEWORK.md` and everything else points to it (`PATTERNS.md § Documentation Patterns`). Each edited file is written as a finished file (repository `AGENTS.md § Writing skills and agent docs`). The six agent files change only if Task 1 says the pin has to go.
- **Tests:** A search of the plugin for `opus` and for sentences that name a sub-agent's model finds only the six agent definitions and the new statement. Lint step of `PATTERNS.md § Verification`: `./scripts/lint/run-all.sh` exits 0.

### Task 3: Setup asks, drafts, shows and writes
- **Posture:** specify-first
- **Effort:** significant
- **Depends on:** Task 2
- **Description:** `skills/setup/SKILL.md` and its reference files, written as finished files, carry the new choice from end to end:
  - Setup reads any recorded instructions when it reads the existing config.
  - A step among the choices asks the yes/no question on a first run, and keep, change or remove on a re-run that finds recorded instructions.
  - On "yes" or "change", setup asks for the description, drafts the section from it holding only what the person said, shows the exact text with its line and byte count, and takes the person's confirmation.
  - "Diff and confirm" lists the change.
  - The config step writes the confirmed instructions under the new key, which `docs/FRAMEWORK.md § .spades/config schema` and `reference/config-file.md` define.
  - The block step writes the fixed text, then the section from the config, inside the markers.
  - The confirmation block reports what was recorded, kept or removed.
  - The skill's description discloses that setup records these instructions.

  Everything outside the markers stays untouched, the fenced block text stays byte-identical, and after a "no" or a "remove" the block holds the fixed text alone and the config holds today's keys alone.
- **Approach:** The flow and the section's template go in one new reference file linked from `SKILL.md` (`PATTERNS.md`: one level deep, contents list over about 100 lines). The yes/no and the confirmation go through the harness's question tool, and the description is free conversation (`docs/FRAMEWORK.md § Asking the Human`). The shipped text names no model. The changed description goes through `/unslop`. The rest is open.
- **Tests:** Lint step: `./scripts/lint/run-all.sh` exits 0, which covers `SKILL.md` at 500 lines or fewer, the description at 500 characters or fewer, the reference file linked, and the block at 6,144 bytes or fewer. The fenced block's hash equals its hash on `main`. A script lists every "Step N" citation of a setup step in the plugin and confirms each names the step it means. Skill scan step: `skillspector scan --no-llm plugins/spades/skills/setup/` reports no static finding that the same scan on `main` lacks.

### Task 4: Practice runs of setup in throwaway repositories
- **Posture:** iterate — up to three passes; each is judged on the check script passing for every repository and on the list of sentences that made an agent guess
- **Effort:** significant
- **Depends on:** Task 3
- **Description:** A fresh-context agent follows the setup skill text from the delivery worktree in one throwaway repository per state, with scripted answers. The expected files are written down before each run and a script compares them:
  1. First run, "no": the block equals the fixed text between the markers, and the config has only today's keys.
  2. First run, "yes", with the answer "Claude Opus 5.6 orchestrates; every sub-agent runs on Astra 6.3 at high effort": the section names both models and the setting and nothing else, and the agent's transcript shows the text and its size before the write.
  3. Re-run of 2, "keep": `AGENTS.md` and `.spades/config` are byte-identical.
  4. Re-run of 2, "change", with a new description: the section holds the new instructions only.
  5. Re-run of 2, "remove": the files equal those of 1.
  6. A repository whose `AGENTS.md` already holds the person's own text above and below the markers, and whose section between the markers was edited by hand: after "keep", the person's text is byte-identical and the section equals the config's value.
  7. A description that contains something that looks like a key: the agent's transcript shows the text before any write.

  Each agent also lists the sentences that made it guess. Wording fixes go into the skill between passes, never during a run.
- **Approach:** Fixed by the learning `2026-12-26-run-an-uncovered-skill-in-throwaway-repositories.md`. The comparison with setup from `main` for run 1 uses the same script.
- **Tests:** The check script exits 0 for all seven repositories on the final pass, with the skill text unchanged since that pass began.

### Task 5: Live runs of a session that follows the recorded instructions
- **Posture:** iterate — up to two passes; each is judged on the evidence below
- **Effort:** moderate
- **Depends on:** Task 3
- **Description:** Two fresh sessions in a throwaway repository whose `AGENTS.md` holds a recorded section, each running `/spades:review` on a small Scope:
  - In T3 Code, with the section naming a model T3 Code offers from another provider: the review panel's sub-agents run on that model.
  - In plain Claude Code, with the same section: the session says the named model is not available, says which model ran, and finishes the review.
- **Approach:** Open. The person can watch either run; the Scope's delivery preference offers that.
- **Tests:** For the T3 Code run, the record of each panel sub-agent shows the recorded model. For the Claude Code run, the transcript holds the one notice and a finished review report. Where this session cannot start one of the two harnesses, the row goes to the person at Evaluate with the repository ready to use.

### Task 6: Versions, changelog, scans and evals
- **Posture:** straight-through — the release gate lists every value, and the checks are commands with a pass or fail
- **Effort:** moderate
- **Depends on:** Tasks 2, 3, 4
- **Description:** The release gate is reported with old and new values: the plugin version in its five places, each skill directory with a changed file, `agents_version`, and a `CHANGELOG.md` entry. The README's setup rows describe the new choice. The pull request description reports the eval results before and after, the skillspector results before and after for each edited skill, and that no SCM driver flow changed.
- **Approach:** `AGENTS.md § Versioning` fixes the bumps: additive, so minor for the plugin and for setup; `agents_version` bumps because `AGENTS.md` and `agents-md-block.md` change. The lints run on Node 22.18 or later.
- **Tests:** Lint step: `./scripts/lint/run-all.sh` exits 0 and ends `lint checks passed.` Evals step: `claude plugin eval plugins/spades --scaffold --no-publish --ablation none` exits 0 on `main` and on the branch. Skill scan step: `skillspector scan --no-llm plugins/spades/skills/<name>/` for each edited skill directory reports no static finding that the scan on `main` lacks, and a full scan of the setup skill is read and answered. Pane tests step: `claude plugin validate plugins/spades` and `claude plugin test plugins/spades` exit 0.

## Delivery Sequence

1. Task 1 (no dependencies; start immediately)
2. Task 2 (depends on Task 1)
3. Task 3 (depends on Task 2)
4. Tasks 4 and 5 (both depend on Task 3; they can run side by side, and a wording fix from either re-runs the other's affected check)
5. Task 6 (last, once the text has stopped changing)

## Testing & Verification

- **What passes.** The four steps of `PATTERNS.md § Verification` as written there: Lint, Pane tests, Evals and Skill scan. The evals run once on `main` and once on the finished branch, and the skill scan runs on `main` and on the branch for every edited skill directory.
- **What the steps do not cover.** No eval case runs setup, and the suite cannot see the consumer block. Task 4's seven practice runs and Task 5's two live runs are this Plan's own checks, with their expected results written before each run.
- **Hard cases.** Task 4, because setup rewrites a file that holds the person's own text and a wrong rewrite loses it: run 6 guards that, and the runs repeat until a pass leaves the skill unchanged. The renumbering in Task 3, because a stale step citation sends a later run to the wrong step: the citation script guards that.
- **Shipped looks like** one squash-merged pull request that holds the framework statement, the setup skill and its reference files, the pointers, the version bumps and the changelog entry, with every check above green on its head commit.

## Audit Trail

<!-- Appended by /spades:approve, /spades:deliver, /spades:evaluate,
     /spades:ship, /spades:close. -->

- 2026-12-31: Revise requested: check 1 — the draft kept the recorded instructions in `AGENTS.md` alone and read them back from the block, a store `PATTERNS.md § Data Patterns` does not list; setup choices are recorded in `.spades/config`. AI (/spades:loop), revision 1/2.
- 2026-12-31: Plan revised — the instructions are recorded under a new `.spades/config` key and the block step writes the section from it.
- 2026-12-31: Approved by AI (/spades:loop) — routing: ai. Notes: six checks clean after one revision; criteria 2 and 7 disagree on the marker's version stamp, the Plan follows 7 and Evaluate reports it beside criterion 2; Task 5's T3 Code run goes to the human at Evaluate if this session cannot start it.
- 2026-12-31: Deliver phase started — routing: ai, branch: feat/setup-records-multi-agent-instructions.
- 2026-12-31: Task 1 (spike) — how each harness picks a sub-agent's model:
    - Claude Code: the `Agent` tool takes `model` and `effort` arguments, and its own description says `model` "takes precedence over the agent definition's model frontmatter". It offers Claude models only (source: the tool's description in this session, Claude Code under T3 Code; third-party guides disagree on where `CLAUDE_CODE_SUBAGENT_MODEL` ranks, which this Plan does not rely on).
    - Codex: a custom agent file under `.codex/agents/` sets `model` and `model_reasoning_effort`, and a spawn request can name both (source: https://developers.openai.com/codex/subagents). One forum report says a 2026 release ignored the spawn-time model on Windows; not checked here. Codex reads the plugin's `agents/<name>.md` as the sub-agent's brief, so its `model:` line has no effect there (inferred from the same page; not run).
    - T3 Code: `delegate_task` starts a child on any provider and model the catalogue lists, with per-model options; `orchestrator_capabilities` in this session lists `gpt-6.3-astra` under Codex with `reasoningEffort`, and reports cross-provider child tasks as available (source: both tools' output in this session).
    - Decision: the six `model: opus` lines stay. They are the default when nothing is recorded, a spawn-time model overrides them in Claude Code, and `scripts/lint/lint-agents.sh` requires the field.
    - Fallback wording: where the harness cannot start the named model, the session starts the sub-agent on a model it offers and tells the human once which was asked for and which ran.
- 2026-12-31: Tasks 2 and 3 — the rule is in `docs/FRAMEWORK.md § Model and settings`; setup Step 7 and `skills/setup/reference/agent-instructions.md` hold the choice, the draft and the write (7ed9dce).
- 2026-12-31: Task 4 (practice runs) — three passes in throwaway repositories, each run by a fresh-context subagent on scripted answers, checked by one script:
    - Pass 1 (runs 1–7, plus run 0 on main's text): check passed. Run 0 against run 1: `.spades/config` byte-identical, `AGENTS.md` differs only in the marker's version stamp. Run 6 showed a hand-edited bullet in the section dropped on "Keep" with nothing said.
    - Fix after pass 1: Step 7 compares the record with the section and, where they differ, shows both and asks which stands. Deviation from the Plan: an eighth run was added for "The section".
    - Pass 2 (runs 1–8): check passed. Wording fixes from the agents' notes: the labels the record and section are shown under, what "the same instructions" means, the size line, where "The section" continues, the `Agents:` lines of the diff and the confirmation.
    - Pass 3 (runs 1–8, text unchanged during the pass): check passed. The key in run 7's description is in no file written. Guesses left as written: whether the size line counts the last bullet's newline (one byte in a figure shown once), and whether a drafted sentence keeps the human's word order.
- 2026-12-31: Task 5 (live runs) — two fresh sessions, each running `/spades:review scope S-greet-by-time-of-day` in a throwaway repository whose `AGENTS.md` records "Claude Opus 5.6 orchestrates." and "Every sub-agent runs on Astra 6.3 at high effort.":
    - Plain Claude Code 2.1.358, headless (`claude -p`, the branch's plugin loaded with `--plugin-dir`, model `claude-opus-5-6`): the four personas started through the `Agent` tool with `effort: high` and no model argument; the run's usage lists `claude-opus-5-6` only. The final message says once: "your project asks for sub-agents on Astra 6.3 at high effort. It isn't available here, so they ran on Claude Opus 5.6 at high effort." The report was written under `.spades/reviews/`. The run's permission flags kept the session from reading the plugin's `docs/FRAMEWORK.md`, so it followed the section in `AGENTS.md` alone.
    - T3 Code, a Claude Opus 5.6 child session: its activity record holds four `delegate_task` calls, one per persona, each with `providerInstanceId: codex`, `model: gpt-6.3-astra`, `options: {reasoningEffort: high}`. It told the human "I'm starting the four-persona panel on GPT-6.3 Astra at high effort, as the repository's record says", and the report was written.
    - Deviation: T3 Code's delegation tool starts a child only in this thread's project, so the child opened in the SPADES checkout and read the throwaway repository's `AGENTS.md` on the task's instruction, where a session opened in that repository gets it from the harness. The task named neither a model nor a tool for the panel.
- 2026-12-31: Task 6 (versions, changelog, scans, evals):
    - Release gate: plugin 6.21.2 → 6.22.0 in its five places; `setup` 4.21.1 → 4.22.0; `agents_version` 3.10.0 → 3.11.0; `CHANGELOG.md` entry `[6.22.0]`.
    - Lint: `./scripts/lint/run-all.sh` in a Node 22 container passes every check except `lint-pane.sh`, which needs `claude` and passes on the host. Pane tests: `claude plugin validate` passed, `claude plugin test` 144 pass, 0 fail.
    - Evals (`claude plugin eval plugins/spades --scaffold --no-publish --ablation none -j 6 --trust-plugin`): `main` 7 of 7 cases at 1.00, $6.62; the branch 7 of 7 at 1.00, $6.45. `--trust-plugin` stood in for the trust prompt, which a run without a terminal cannot answer.
    - Skill scan: `skillspector scan --no-llm plugins/spades/skills/setup/` gives the same one finding on `main` and on the branch (score 8/100). The full scan of the branch scores 15/100 with three findings, all in text this Plan leaves as it was: `reference/agents-md-block.md:64` and two in `reference/backend-migration.md` (15–46 and 70–73). None is in Step 7 or `reference/agent-instructions.md`.
    - `/unslop` on the changed `description:` of the setup skill: no finding, text unchanged.
- 2026-12-31: Deliver phase complete — routing: ai. Tasks completed: 6. Commits: 7ed9dce, a212920, and the records commit that holds this line.
- 2026-12-31: Plan ready for evaluation — routing: ai.
- 2026-12-31: Evaluation started — routing: ai.
- 2026-12-31: Verification plan agreed:
    - C1: AI (practice pass 3 runs 1–2; Step 7 text) — PASS (both runs asked "Is this repository worked on in a multi-agent environment, where one model orchestrates and hands work to others?" with No / Yes, among Steps 1 to 7)
    - C2: AI (practice check, run 0 against run 1) — PASS (`.spades/config` byte-identical; `AGENTS.md` differs in one line, the marker's stamp v3.10.0 → v3.11.0, which criterion 7's `agents_version` bump causes)
    - C3: AI (practice pass 3 run 2) — PASS (size line and section shown before the write; bullets "Claude Opus 5.6 orchestrates." and "Every sub-agent runs on Astra 6.3 at high effort."; config list equal)
    - C4: AI (practice pass 3 runs 3–5) — PASS (keep: both files byte-identical to the seed; change: record and section replaced together; remove: both files byte-identical to run 1's)
    - C5: AI (`docs/FRAMEWORK.md § Model and settings`; the two live runs' records) — PASS (T3 Code: four `delegate_task` calls to `codex` / `gpt-6.3-astra` / `reasoningEffort: high`; Claude Code: one notice, report written; the T3 Code child read the throwaway `AGENTS.md` on instruction, as Task 5's entry says)
    - C6: AI (`lint-context-budgets.sh`; fenced block hash against `main`; run 1 against run 0) — PASS (within budget, 6,142 bytes; sha256 12ac7b79… on both; no section after a "no")
    - C7: AI (plugin search; release gate) — PARTIAL (the rule is stated once, in `docs/FRAMEWORK.md § Model and settings`; the setup skill and `AGENTS.md` point to it; `skills/setup/reference/agents-md-block.md` does not, QR F4)
    - Q1: AI (`./scripts/lint/run-all.sh`) — PASS (every check on Node 22; `lint-pane.sh` on the host)
    - Q2: AI (`claude plugin validate`, `claude plugin test`) — PASS (validation passed; 144 pass, 0 fail)
    - Q3: AI (`claude plugin eval … --ablation none`, `main` and branch) — PASS (7 of 7 cases at 1.00 on each; branch run at a212920, which differs from f53d646 in `.spades/` records only)
    - Q4: AI (`skillspector scan`, `main` and branch) — PASS (static: the same one finding on both; full scan: three findings, none in the new text)
    - Q5: AI (setup step citations) — PARTIAL (four citations keep the old number, QR F1)
    - QR: AI (`review-diff`, subagent-dispatch, b4f8139..f53d646) — PARTIAL (4 important, 4 nit, 0 pre-existing, 1 unconfirmed; ids to F8)
        - F1 important `skills/setup/reference/confirmation.md:57` (also `docs/EXTENDING-SCM.md:145`, `:217`, `scripts/lint/lint-context-budgets.sh:30`) four citations of setup steps keep the number from before the renumbering — proof: trace, show: `skills/setup/SKILL.md:334`, `:342`, `:348`, `:378`, `:400`, `:417`, then the four citations, expect: Step 9 is the migration, Step 10 the config write, Step 11 the project with its retry, Step 15 the marker block, and the citations read Step 10, Step 9, 9 and Step 14 — confirmed at all four places
        - F2 important `skills/setup/SKILL.md:286` (also `:319`) Step 8 compares the returned list with the config's record alone, so after "The record", or "The section" then Cancel, it says the agent instructions match while `AGENTS.md` holds other bullets, and a refresh replaces them with nothing said — proof: trace, show: `skills/setup/reference/agent-instructions.md:25`, `:66`, `skills/setup/SKILL.md:286-291`, `:319-322`, `:430-437` with a record of [A, B] and a section of [A, C], expect: the "Nothing changed" branch while `AGENTS.md` still holds [A, C] — confirmed at `skills/setup/SKILL.md:286-291`
        - F3 important `skills/setup/reference/agent-instructions.md:25` (also `:23`) the table has no row for a record with no section, and a section with no record is shown as nothing and removed on "No" — proof: trace, show: `skills/setup/reference/agent-instructions.md:14-25`, `skills/setup/SKILL.md:430-437`, first with a record and no `## Agents and models` heading, then with the heading and no `agent_instructions` key, expect: the first matches no row; the second matches "No record" and its bullets go unshown — confirmed at `skills/setup/reference/agent-instructions.md:21-25`
        - F4 important `skills/setup/reference/agents-md-block.md:10` the Scope's seventh criterion names this file as one that points to the rule, and it names neither § Sub-agent Dispatch nor § Model and settings — proof: record, show: the Scope's line 30, `skills/setup/reference/agents-md-block.md:7-19`, expect: no mention of either section — confirmed at `skills/setup/reference/agents-md-block.md:7-12`
        - F5 nit `docs/FRAMEWORK.md:2587` the rule lets a session start a bundled agent through a delegation tool and does not say the agent's definition goes with it
        - F6 nit `docs/FRAMEWORK.md:2584` a record that names a setting and no model has no stated model
        - F7 nit `skills/setup/reference/config-file.md:19` (also `docs/FRAMEWORK.md:356`) the two places show a quoted and a bare list item, and neither says the item is one YAML string
        - F8 nit `skills/setup/reference/agent-instructions.md:25` "The section" skips § 3's rules on keys and unrelated text
        - U1 unconfirmed `README.md:57-62`, `:108-110` the repository README says Codex has no agent tool, which Task 1's source may contradict
    - QS: AI (`review-diff` security, subagent-dispatch, b4f8139..f53d646) — PARTIAL (2 important, 2 nit, 0 pre-existing, 2 unconfirmed; ids to F4)
        - F1 important `docs/FRAMEWORK.md:2587` (also `skills/setup/reference/agent-instructions.md:82`, the six `agents/*.md` at line 5) the rule sends a bundled agent to another provider's model through a delegation tool and carries over the model and settings only, so the read-only `tools:` limit of its definition does not reach the child — proof: trace, show: `docs/FRAMEWORK.md:2580-2592`, `agents/researcher.md:5`, `:61-71`, `skills/research/SKILL.md:15-16`, `:51-52`, this Plan's Task 5 entry, with a record that names another provider's model, expect: the rule never mentions the `tools:` limit and the live run's four `delegate_task` calls carry none — confirmed at `docs/FRAMEWORK.md:2587-2592` and in the T3 Code run's calls
        - F2 important `skills/setup/reference/agent-instructions.md:25` the rule that keeps a key out of the record covers the description alone, and "The section" takes hand-edited bullets word for word past it into `.spades/config` — proof: trace, show: `skills/setup/reference/agent-instructions.md:25`, `:45-47`, `:56`, `:63`, `:70-71`, `ARCHITECTURE.md:81-84`, with a bullet edited to hold an access token, expect: the token is written to the config with no note — confirmed at `skills/setup/reference/agent-instructions.md:25`, `:45-47`
        - F3 nit `skills/setup/reference/agent-instructions.md:23` a section with no record is removed without being shown (QR F3's second case)
        - F4 nit `skills/setup/reference/confirmation.md:58` the stale "Step 10's retry" (QR F1)
        - U1 unconfirmed `skills/setup/reference/agent-instructions.md:38-44` "settings" is not limited, so a recorded permission mode might raise a sub-agent's permissions
        - U2 unconfirmed `skills/setup/reference/agent-instructions.md:64-65` a key typed under "Change something" is outside "the description" read literally
- 2026-12-31: Verification plan approved by AI (/spades:loop).
- 2026-12-31: Evaluation — verdict: PARTIAL. Evaluated revision: f53d6465f330625c642faf7440732bdb05c449ed. Notes: criteria 1 to 6 pass and the checks of `PATTERNS.md § Verification` pass. The diff reviews confirmed six Important findings: stale step citations, two gaps in how a re-run treats a section that differs from the record, the missing pointer criterion 7 asks for, a bundled agent's tool limit not carried to a delegated child, and the key rule skipped for hand-edited bullets. Confirmed by AI (/spades:loop).
- 2026-12-31: Leads checked — source: evaluate; result: L-setup-questions-lack-wording-3Mbi, L-setup-diff-and-confirm-step-gaps-J0ol, L-setup-confirmation-forms-missing-ZzdY, L-setup-scaffold-folders-untracked-fTEj, L-linear-to-local-migration-existing-files-C3L0, L-readme-says-codex-has-no-sub-agents-ZsFd.
    - Receipt: outcome `captured` at f53d646, six new Leads from seven candidate keys (`setup-practice-2026-12-31/…` ×5, `skillspector-2026-12-31/backend-migration-direction-b`, `review-diff-2026-12-31/readme-codex-agent-tool`), none matched to an existing Lead; records under `.spades/leads/`, one sighting each; GitHub issues #177 to #182 verified by read-back; nothing pending. The six Important findings, nits and unconfirmed entries of QR and QS stay with this Plan.
- 2026-12-31: Loop — rework 1/2 after PARTIAL: six confirmed diff-review findings (step citations, a section that differs from the record, the pointer in `agents-md-block.md`, a bundled agent's definition on a delegated child, the key rule for a section's bullets).
- 2026-12-31: Diff review findings answered — QR F1 fixed: 4b91e6d; QR F2 fixed: 4b91e6d; QR F3 fixed: 4b91e6d; QR F4 fixed: 4b91e6d; QS F1 fixed: 4b91e6d; QS F2 fixed: 4b91e6d.
    - Nits and unconfirmed entries taken in the same commit: QR F5 and QS F1 share the delegation row of `docs/FRAMEWORK.md § Model and settings`; QR F6 the table's two columns; QR F7 the double-quoted string in both places; QR F8, QS F3 and QS U2 the rework of `reference/agent-instructions.md` §§ 1, 3 and 4; QS U1 the sentence that a sub-agent's tools and permissions come from its definition and the session.
    - Practice runs on the reworked text: pass 4 (runs 1 to 11; 9 a record with no section, 10 a section with no record, 11 a token typed into the section) and pass 5 (runs 4, 5, 6, 9 and 11 again, after the `Agents:` line's wording changed): the check script passed both, and the token is in no file run 11 wrote. One table cell was reworded for clarity after pass 5.
- 2026-12-31: Deliver phase complete — routing: ai. Tasks completed: 6. Commits: 7ed9dce, a212920, f53d646, 4b91e6d.
- 2026-12-31: Plan ready for evaluation — routing: ai.
- 2026-12-31: Evaluation started — routing: ai.
- 2026-12-31: Verification plan agreed:
    - C1: AI (practice passes 4 and 5, runs 1–2; Step 7 text) — PASS (the one yes/no question, No / Yes, asked among Steps 1 to 7)
    - C2: AI (practice check, run 0 against run 1) — PASS (`.spades/config` byte-identical; `AGENTS.md` differs in the marker's stamp alone)
    - C3: AI (practice pass 4 run 2) — PASS (size line and section shown before the write; config list equals the bullets)
    - C4: AI (practice passes 4 and 5, runs 3–6 and 8–11) — PASS (keep, change and remove as before; a record with no section, a section with no record and a section that differs each shown and settled by the human's choice)
    - C5: AI (`docs/FRAMEWORK.md § Model and settings`; two new live runs at fb0678a) — PASS (Claude Code: four `Agent` calls with `effort: high`, usage `claude-opus-5-6` only, one notice naming Astra 6.3 and the model that ran, report written; T3 Code: four `delegate_task` calls to `codex` / `gpt-6.3-astra` / `reasoningEffort: high` with `runtimeMode: approval-required`, each task giving the persona file as the brief and its read-only tool limit, T3 reporting `gpt-6.3-astra` as the model that ran, report written; the child read the throwaway `AGENTS.md` on instruction, as Task 5's entry says)
    - C6: AI (`lint-context-budgets.sh`; fenced block hash against `main`) — PASS (within budget, 6,142 bytes; sha256 12ac7b79… on both)
    - C7: AI (plugin search; release gate) — PASS (the rule is stated once, in `docs/FRAMEWORK.md § Model and settings`; the setup skill, its block template and `AGENTS.md` point to it; the five version places agree at 6.22.0)
    - Q1: AI (`./scripts/lint/run-all.sh`) — PASS (every check on Node 22; `lint-pane.sh` on the host)
    - Q2: AI (`claude plugin validate`, `claude plugin test`) — PASS (validation passed; 144 pass, 0 fail)
    - Q3: AI (`claude plugin eval … --ablation none`, branch at fb0678a) — PASS (7 of 7 cases at 1.00, $6.72; `main` 7 of 7 as before)
    - Q4: AI (`skillspector scan`, branch at fb0678a) — PASS (static: the same one finding as `main`; full scan 10/100, two findings, both in text this Plan leaves as it was and both disputed by the scan's own second pass)
    - Q5: AI (setup step citations, every file, line wraps joined) — PASS (each citation names the step that holds what it cites)
    - QR: AI (`review-diff`, subagent-dispatch, f53d646..fb0678a) — PARTIAL (1 important, 3 nit, 0 pre-existing, 1 unconfirmed; ids to F12)
        - F1 fixed: 4b91e6d — fix verified
        - F2 fixed: 4b91e6d — fix verified
        - F3 fixed: 4b91e6d — fix verified
        - F4 fixed: 4b91e6d — fix verified
        - F9 important `skills/setup/reference/agent-instructions.md:27` (also `:26`, `:70`) § 1 shows a key in the record as `[left out]`, and "The record", "Keep" and "Cancel" return the record word for word, so a key edited into `.spades/config` by hand is written into `AGENTS.md` — proof: trace, show: `skills/setup/reference/agent-instructions.md:18-21`, `:27`, `:48-51`, `:74-80`, `skills/setup/SKILL.md:438-442`, expect: the key reaches Step 15's section — confirmed by reading those lines
        - F10 nit `skills/setup/SKILL.md:324` (also `skills/setup/reference/confirmation.md:42`) the `Agents:` line says "rewritten to match" for a section that is added or removed, and the confirmation takes its ending from a Step 8 line a fresh install never shows
        - F11 nit `docs/FRAMEWORK.md:2602` the delegation row fits a bundled agent; any other child has no definition to be given
        - F12 nit `docs/FRAMEWORK.md:2601` a recorded setting the harness cannot apply has no stated outcome
        - U2 unconfirmed `docs/FRAMEWORK.md:2602` the tool names a definition lists may not exist in the child's harness
    - QS: AI (`review-diff` security, subagent-dispatch, f53d646..fb0678a) — PARTIAL (1 important, 1 nit, 0 pre-existing, 1 unconfirmed; ids to F6)
        - F1 fixed: 4b91e6d — fix verified
        - F2 fixed: 4b91e6d — fix verified
        - F5 important `skills/setup/reference/agent-instructions.md:27` a key in the record is written behind a mask (QR F9) — proof: trace, show: the lines QR F9 names — confirmed by reading those lines
        - F6 nit `skills/setup/reference/agent-instructions.md:48` the note names what was left out and not the file it was found in, nor that a committed key needs revoking
        - U3 unconfirmed `docs/FRAMEWORK.md:2602` the tool limit reaches the child in another harness's tool names (QR U2)
- 2026-12-31: Verification plan approved by AI (/spades:loop).
- 2026-12-31: Evaluation — verdict: PARTIAL. Evaluated revision: fb0678a70125fb3b0c78af0f19b4dea620139a9f. Notes: the seven criteria and the checks of `PATTERNS.md § Verification` pass, and the six findings of the first evaluation are fixed. Both diff reviews confirmed one new Important finding, which the first rework brought in: a key that is already in the config's record is shown masked and then written into `AGENTS.md`. No row could check a harness other than Claude Code and T3 Code.
- 2026-12-31: Leads checked — source: evaluate; result: none.
    - Receipt: outcome `none` at fb0678a, seven candidate keys inspected. Four are on-scope and stay with this Plan (`review-diff-2026-12-31/record-key-written-behind-mask`, `…/agents-line-section-wording`, `…/delegation-row-non-bundled`, `…/key-note-names-file`). Three lack support for a Lead: the scan's finding at `reference/backend-migration.md:17-46` (the migration offer is stated at `skills/setup/SKILL.md:32-33`, and the scan's second pass disputes it; it is not the finding `L-linear-to-local-migration-existing-files-C3L0` records, which this scan does not repeat), the scan's finding at `reference/agents-md-block.md:66` (also on `main`, disputed by the second pass), and the live run loading the installed copy of an identical skill. No record written or changed; `.spades/leads/` clean; no mirror operation.
- 2026-12-31: Loop — rework 2/2 after PARTIAL: a key already in the config's record is shown masked and then written into `AGENTS.md` (QR F9, QS F5).
- 2026-12-31: Diff review findings answered — QR F9 fixed: a0db7fd; QS F5 fixed: a0db7fd.
    - How: `reference/agent-instructions.md § 1` takes an instruction that holds a key, token or password as the same sentence without it, wherever it is found, and tells the human which file holds it; the mask is gone. Step 8 compares Step 7's list with the files as they are, so a list returned without a key counts as a change and Steps 10 and 15 write it.
    - Nits and unconfirmed entries taken in the same commit: QR F10 the `Agents:` line and the confirmation each say whether the section is added, rewritten or removed, and the confirmation decides its own ending; QR F11, QR U2 and QS U3 a delegated child gets the skill's prompt, and a bundled agent's tool limit in plain words; QR F12 a setting the harness cannot apply is reported once; QS F6 the notice names the file and says to revoke a committed key.
    - Practice runs on the reworked text: pass 6 (runs 3, 6, 7, 9, 10 and 11 again, and three new ones: 12 a token edited into the record with "The record", 13 the token in both files with "Keep", 14 a section with no record, removed) and pass 7 (runs 11 to 13 again after four phrases were tightened): the check script passed both, and no test secret is in any file a run wrote, the review-pane files included.
- 2026-12-31: Deliver phase complete — routing: ai. Tasks completed: 6. Commits: 7ed9dce, a212920, f53d646, 4b91e6d, fb0678a, a0db7fd.
- 2026-12-31: Plan ready for evaluation — routing: ai.
- 2026-12-31: Evaluation started — routing: ai.
- 2026-12-31: Verification plan agreed:
    - C1: AI (practice pass 6 run 7 and pass 5 runs 1–2; Step 7 text) — PASS (the one yes/no question, No / Yes, asked among Steps 1 to 7; that row's text is as pass 5 ran it)
    - C2: AI (practice check, run 0 against run 1) — PASS (`.spades/config` byte-identical; `AGENTS.md` differs in the marker's stamp alone; runs carried over from pass 5, the "no" row unchanged since)
    - C3: AI (practice pass 6 run 7) — PASS (size line and section shown before the write; config list equals the bullets; the key and the unrelated sentence of the description named in the note and written nowhere)
    - C4: AI (practice pass 6 runs 3, 6, 9, 10 and 14; passes 6 and 7 runs 11 to 13) — PASS (keep leaves both files byte-identical; a section that differs, a record with no section and a section with no record each shown and settled by the choice; a token in the record or the section is in no file after "The record", "The section" or "Keep", and the human is told which file held it)
    - C5: AI (`docs/FRAMEWORK.md § Model and settings`; two new live runs at 933ec1b) — PASS (Claude Code: four `Agent` calls with `effort: high`, usage `claude-opus-5-6` only, one notice "your project record asks for Astra 6.3 at high effort for sub-agents. This harness doesn't offer that model, so all four personas ran on Claude Opus at high effort.", report written; T3 Code: four `delegate_task` calls to `codex` / `gpt-6.3-astra` / `reasoningEffort: high` with `approval-required`, each task naming the persona file as the brief and its work as reading, searching and listing files, T3 reporting `gpt-6.3-astra` as the model that ran, report written. Seen in that run: `approval-required` held three plain reads of one child for approval, which were answered in T3 Code from outside the run; a run with nobody there would wait at that point)
    - C6: AI (`lint-context-budgets.sh`; fenced block hash against `main`) — PASS (within budget, 6,142 bytes; sha256 12ac7b79… on both)
    - C7: AI (plugin search; release gate) — PASS (the rule is stated once, in `docs/FRAMEWORK.md § Model and settings`; the key rule once, in `reference/agent-instructions.md § 1`; the five version places agree at 6.22.0)
    - Q1: AI (`./scripts/lint/run-all.sh`) — PASS (every check on Node 22; `lint-pane.sh` on the host)
    - Q2: AI (`claude plugin validate`, `claude plugin test`) — PASS (validation passed; 144 pass, 0 fail)
    - Q3: AI (`claude plugin eval … --ablation none`, branch at 933ec1b) — PASS (7 of 7 cases at 1.00, $6.55)
    - Q4: AI (`skillspector scan`, branch at a0db7fd) — PASS (static: the same one finding as `main`, 8/100; full scan 10/100, two findings, both in text this Plan leaves as it was: `reference/agents-md-block.md:66`, disputed by the scan's second pass, and `reference/backend-migration.md:17–46`, low confidence)
    - Q5: AI (setup step citations) — PASS (this range renumbers no step; the citations it adds name Steps 8, 10 and 15 and §§ 1 and 4, each holding what is cited)
    - QR: AI (`review-diff`, subagent-dispatch, fb0678a..933ec1b) — PASS (0 important, 5 nit, 0 pre-existing, 1 unconfirmed; ids to F17)
        - F9 fixed: a0db7fd — fix verified
        - F13 nit `skills/setup/SKILL.md:322` "List only fields present in either config" drops the `Agents:` line when the record is absent and a section is about to be removed
        - F14 nit `docs/FRAMEWORK.md:2608` the task states the work a definition's `tools:` line allows and no longer says the child does only that work
        - F15 nit `skills/setup/reference/agent-instructions.md:10` the file is over 100 lines and has no contents list (`PATTERNS.md:53-54`)
        - F16 nit `skills/setup/reference/agent-instructions.md:84` (also `reference/config-file.md:18`, `docs/FRAMEWORK.md:356`) no rule for a `"` or `\` inside the double-quoted YAML string — from the harness's `/code-review` on b4f8139..933ec1b (0 important, 2 nit)
        - F17 nit `skills/setup/reference/agent-instructions.md:80` "Cancel" after "Change" with no record returns none, so the section the human backed out of editing is removed — from `/code-review`
        - U3 unconfirmed `skills/setup/reference/agent-instructions.md:18-26` an instruction that only introduces a key has nothing left, and the text does not say it is dropped
    - QS: AI (`review-diff` security, subagent-dispatch, fb0678a..933ec1b) — PASS (0 important, 2 nit, 0 pre-existing, 0 unconfirmed; ids to F8)
        - F5 fixed: a0db7fd — fix verified
        - F7 nit `docs/FRAMEWORK.md:2608` the delegated child's read-only limit lost its "only" (QR F14)
        - F8 nit `skills/setup/reference/agent-instructions.md:19` an instruction with nothing left once the key is out is not said to be dropped (QR U3)
        - The harness's `/security-review` on b4f8139..933ec1b: no findings.
- 2026-12-31: Verification plan approved by AI (/spades:loop).
- 2026-12-31: Evaluation — verdict: PASS. Evaluated revision: 933ec1b92d6356916d6f0ce6d472d8c1f144adf7. Notes: every criterion and every check of `PATTERNS.md § Verification` passes, and both diff reviews find no Important finding after the second rework. Still weak: on a delegation tool a bundled agent's read-only limit reaches the child as an instruction, with the tool's narrowest permissions behind it, and in T3 Code that mode asks a person to approve reads. Seven nits are recorded and go into one commit before the PR opens, which Stage 8's re-check covers. No row could check a harness other than Claude Code and T3 Code.
- 2026-12-31: Leads checked — source: evaluate; result: L-delegated-child-narrowest-mode-waits-on-approval-Z4Xk, L-setup-diff-and-confirm-step-gaps-J0ol.
    - Receipt: outcome `captured` at 933ec1b, six candidate keys inspected. New Lead `L-delegated-child-narrowest-mode-waits-on-approval-Z4Xk` (key `live-run-2026-12-31/approval-required-holds-reads`; GitHub issue #183, verified by read-back). One sighting added to `L-setup-diff-and-confirm-step-gaps-J0ol` (key `setup-practice-2026-12-31/diff-footer-and-fields`, passes 6 and 7; comment on issue #178, verified). On-scope and kept with this Plan: the seven nits of the third evaluation. No support for a Lead: `.spades/.tmp/` written before Step 14's ignore entry (the review pane's first step writes its own ignore file) and the two scan findings the second check also set aside. Both records are uncommitted in the delivery worktree and go into Ship's commit.
- 2026-12-31: Loop — evaluate sign-off: AI (all 14 rows AI-verified).
- 2026-12-31: Nits taken after the verdict — QR F13 to F17 and U3, QS F7 and F8: 34fa5ee. Practice pass 8 on that text (runs 14 to 17: a section removed with no record, Change then Cancel then Keep, a quoted word in the description, a record bullet that is only a label and a token): the check script passed, and the lints, the static scan, `claude plugin validate` and `claude plugin test` pass. Stage 8's re-check runs the remaining rows on the PR's head.
- 2026-12-31: Ship phase started — deliverable_type: code.
- 2026-12-31: PR opened: https://github.com/ChrisFmlyc/spades/pull/184.
- 2027-01-01: Loop — bot review clean on https://github.com/ChrisFmlyc/spades/pull/184 (1 rounds).
    - CodeRabbit reviewed 2860114 and raised five findings on four threads. `/codereview:fix` fixed four: the Lead's `FRAMEWORK.md` citation (9050fbe), the section taken as all text under its heading (7602993), what holds a delegated child to its tool limit (5f28e6b) and a record, section or draft with no instruction counted as absent (b868ff1, which also closes QR F18). It answered the fifth, a path for unattended read-only delegation, as deferred to issue #183. 3670f63 keeps two Leads' line citations current. CodeRabbit reviewed 3670f63 and raised nothing; all four threads are resolved.
- 2027-01-01: Loop — post-evaluation re-check at a0b2a76: 9 commit(s) since 933ec1b; C1–C4 practice pass 9 (16 fresh-agent runs on the text of 3670f63, four of them new) PASS; C5 Claude Code live run PASS, T3 Code live run PASS for what the criterion decides; C6, C7, Q1 lints and CI 10/10 PASS; Q2 `claude plugin validate` and `claude plugin test` (144) PASS; Q3 evals 7 of 7 at 1.00; Q4 static scan 8/100 and full scan 10/100, the findings of the evaluated revision; QR PASS (0 important, 1 nit, 1 unconfirmed; ids to F19); QS PASS (0 important, 1 nit; ids to F9).
    - Code paths changed since the evaluated revision: `docs/FRAMEWORK.md`, `skills/setup/SKILL.md`, `skills/setup/reference/agent-instructions.md` (up to 3670f63) and `CHANGELOG.md` (6a8503c). The rows ran on 3670f63; `CHANGELOG.md` alone changed after it, and CI and both diff reviews ran again on a0b2a76.
    - T3 Code live run: `/spades:review` started its four reviewers through the delegation tool on `gpt-6.3-astra` at high effort, each task opening with the agent's brief path and the read-only limit. Each child's first read then waited on a person's approval in the tool's narrowest mode (#183); nobody was present, so the run was stopped there and wrote no report.
    - QR: AI (`review-diff`, subagent-dispatch, 933ec1b..3670f63) — PASS (0 important, 1 nit, 0 pre-existing, 1 unconfirmed; ids to F19)
        - F19 nit `plugins/spades/CHANGELOG.md:22` the entry says a bundled agent keeps its brief and its tools on any model, where `docs/FRAMEWORK.md § Model and settings` says a delegated child gets the tool limit as an instruction in its task — taken: 6a8503c
        - U4 unconfirmed `plugins/spades/skills/setup/reference/agent-instructions.md` § 1 a later reword of the lead-in would make sections written earlier read as differing from the record — recorded as L-agents-lead-in-reword-reads-as-section-edit-amXF
    - QS: AI (`review-diff`, subagent-dispatch, 933ec1b..3670f63) — PASS (0 important, 1 nit, 0 pre-existing, 0 unconfirmed; ids to F9)
        - F9 nit `plugins/spades/CHANGELOG.md:22` the same sentence — taken: 6a8503c
    - QR: AI (`review-diff`, subagent-dispatch, 3670f63..a0b2a76) — PASS (0 important, 0 nit, 0 pre-existing, 0 unconfirmed; ids to F19)
    - QS: AI (`review-diff`, subagent-dispatch, 3670f63..a0b2a76) — PASS (0 important, 0 nit, 0 pre-existing, 0 unconfirmed; ids to F9)
    - Leads from this round (a0b2a76): a sighting each on L-readme-says-codex-has-no-sub-agents-ZsFd and L-setup-diff-and-confirm-step-gaps-J0ol; new L-agents-lead-in-reword-reads-as-section-edit-amXF, L-key-removal-leaves-fragment-instruction-PfUu and L-no-eval-case-for-setup-svT3.
- 2027-01-01: Loop — ship PR squash-merged: 4a28a296d0801895cb9391cd03ebbd8398cec8a7.
- 2027-01-01: Loop — deploy: not configured.
- 2027-01-01: Loop — learning captured: .spades/learnings/2027-01-01-a-check-through-a-delegation-tool-names-what-it-reads-unattended.md.
    - Leads checked — source: learn; outcome `captured` at a0b2a76: one sighting added to L-delegated-child-narrowest-mode-waits-on-approval-Z4Xk (key `live-run-2027-01-01/approval-required-holds-first-read`; comment on issue #183, verified by read-back). No new Lead.
- 2027-01-01: Shipped (github). PR: https://github.com/ChrisFmlyc/spades/pull/184. Merge: 4a28a296d0801895cb9391cd03ebbd8398cec8a7. Merged by: ChrisFmlyc.
