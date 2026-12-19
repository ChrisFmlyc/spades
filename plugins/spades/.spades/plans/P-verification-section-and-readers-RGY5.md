---
id: P-verification-section-and-readers-RGY5
id_suffix: RGY5
scope: S-project-verification-procedure
title: "Verification section in PATTERNS.md and its readers"
depends_on: []
status: shipped
delivery: ai
evaluation: ai
deliverable_type: code
created: 2026-12-19
updated: 2026-12-19
---

# Verification section in PATTERNS.md and its readers

## Technical Approach

`PATTERNS.md` gains a fifth section, Verification: the steps that prove
a change works in this project, each confirmed by the human. One
contract, a new `docs/FRAMEWORK.md § Project Verification`, says what a
step looks like, who writes the section and how each reader uses it.
`/spades:patterns` writes it, `/spades:plan` and `/spades:evaluate` read
it, and `/spades:setup` reports a `PATTERNS.md` without one. Each skill
points to the contract and states only its own action.

### The section

One bullet per step, in the order a person runs them from the
repository root:

```markdown
## Verification

- **Build.** `npm run build` — exits 0.
- **Test.** `npm test` — every suite passes.
- **Run.** `npm run dev` — serves http://localhost:3000.
- **Exercise.** Open /login and sign in as the seeded user — the
  dashboard greets them by name. (unverified)
```

Build, Test, Run and Exercise are the usual steps. A project adds its
own titles (Lint, Typecheck) and leaves out a step it has no use for,
so a library or a documentation repository lists its checks and has no
Run or Exercise. A step ends `(unverified)` until `/spades:patterns` or
the human has seen it pass. The section is filled when it holds at
least one step.

### Who does what

| Skill | Action |
|---|---|
| `/spades:patterns` | Drafts the steps from manifests, CI configuration and the README, citing where each came from. Shows the build, test, lint and typecheck commands and asks whether to run them now; runs only on a yes, and only commands that work on the checkout alone (no credential, no service outside the machine, nothing deployed, published, migrated or deleted). Marks every step it did not see pass `(unverified)`. Writes the section once the human confirms it, as it does every section. |
| `/spades:plan` | Names, in each task's Tests and in Testing & Verification, the step that covers it, with its command as written. |
| `/spades:evaluate` | Takes each AI row's method from the steps. A criterion about behaviour a person would see gets a row that runs the product and exercises it, as an AI row when an agent can run and observe it and a Human row when none can. With no filled section it builds the rows from the Plan and says once that the section is missing. |
| `/spades:setup` | For a complete `PATTERNS.md` with no filled Verification section, prints one line that points at `/spades:patterns`. |

## Risks & Assumptions

- **Architecture change, for the human at Approve.** Task 5 edits this
  repo's own `PATTERNS.md` to add its Verification section, which Scope
  criterion 6 asks for. The section's content is also the human's to
  confirm under `skills/patterns/SKILL.md § Human confirmation`. The
  Plan adds no dependency and no new pattern.
- **Commands read from the repository are run at drafting.** The human
  sees the list before anything runs and chooses whether to run it.
  Commands that need a credential or an outside service, or that
  deploy, publish, migrate or delete, are never offered for a run and
  stay `(unverified)`.
- **The section is the human's record.** `/spades:patterns` is its only
  writer. Evaluate reads it and never edits it, so a first passing run
  in Evaluate leaves an `(unverified)` mark for `/spades:patterns` to
  clear.
- **A stale section sends Evaluate to a command that no longer works.**
  The row fails with the command's error as its evidence, like any
  other row. `last_reviewed` on `PATTERNS.md` stays the staleness
  signal; the Plan adds none.
- **Line budgets.** `skills/evaluate/SKILL.md` is at 451 of 500 lines
  and `skills/setup/SKILL.md` at 456. Each takes a pointer and its own
  action, about ten lines; the contract's text goes in
  `docs/FRAMEWORK.md`. The `patterns` description is at 455 of 500
  characters and is reworded within the limit.
- **Existing consumer files.** A `PATTERNS.md` with the four convention
  sections stays valid: Plan and Evaluate treat a missing section as
  absent, and `/spades:patterns` in Edit mode offers to add it.
- **`plugins/spades/AGENTS.md` and the consumer block are not edited.**
  No operating rule changes, so `agents_version` stays 3.8.0.
- **`/spades:quick` and `/spades:loop` are not edited.** The loop's
  post-evaluation re-check re-runs AI rows whatever their method.
  Quick keeps running the existing test suite.
- **No SCM flow changes**, so the three drivers stay as they are.
- **The eval harness gives the test agent no write tool.**
  `/spades:evaluate` writes the routing to the Plan before it builds the
  table, so a case may stop before the rule it checks. Task 1 finds
  out first and has a fallback.
- **Cost.** One full run of the eval suite is about $3; Task 1's trial
  runs add about $2.

## Prior Learnings Considered

- *Text one agent writes for others to read needs its trust rule planned for every reader, in one place they all load* (`2026-12-18-agent-written-text-needs-its-trust-rule-for-every-reader.md`) — the section's shape, its writer and each reader's use sit in one `docs/FRAMEWORK.md` section that all four skills load; the skills point to it.
  Match reason: tags matched [skills, contracts]
- *The plugin eval harness loads no project instructions from a fixture, so evals test skills and agents on their own* (`2026-12-18-eval-harness-loads-no-fixture-instructions.md`) — Task 1 tries the new case in the harness before the Plan relies on it, and the case reads a fixture file the skill itself opens.
  Match reason: tags matched [evals, testing, spike]
- *Skill trigger phrases name a SPADES noun, or the skill loads for unrelated requests* (`2026-10-27-skill-triggers-name-a-spades-noun.md`) — the trigger added to the `patterns` description names `PATTERNS.md`, and the README row changes in the same task.
  Match reason: tags matched [description, triggers, skillspector]

## Tasks

### Task 1: An eval case for the reader rule
- **Posture:** spike on whether the read-only harness lets `/spades:evaluate` reach its table; specify-first on the case once it does.
- **Effort:** moderate
- **Depends on:** none
- **Description:** A case, `evaluate-rows-use-verification-steps`, in which the fixture has a delivered Plan and a `PATTERNS.md` whose Test step names a command no other file names. It passes when the proposed verification table uses that command and has a row that runs the product for the criterion a person would see.
- **Approach:** Add an `evaluating` variant to `evals/_fixture/build.sh` and a `PATTERNS.md` to the fixture. Run the case on the unchanged skills and record the result. If the harness stops Evaluate before the table in three attempts, write the case against `/spades:plan`'s draft instead (its Tests name the step's command). If neither holds, ship no new case and say so in the PR.
- **Tests:** The case's result before the skill edits and after them; the five existing cases still pass.

### Task 2: The contract in `docs/FRAMEWORK.md`
- **Posture:** specify-first
- **Effort:** moderate
- **Depends on:** none
- **Description:** A new `docs/FRAMEWORK.md § Project Verification`: the step shape, the `(unverified)` mark, when the section counts as filled, its one writer, and each reader's use, including the row for behaviour a person would see and the case with no filled section.
- **Approach:** Write it from § The section and § Who does what above. The Human row points to § The human gate.
- **Tests:** Each of Scope criteria 1–5 maps to a sentence in the section; no other file restates one.

### Task 3: `/spades:patterns` writes the section
- **Posture:** specify-first
- **Effort:** moderate
- **Depends on:** Task 2
- **Description:** The inline template, the locked schema and the HTML template gain Verification; the skill drafts it as § Who does what sets out, and Edit mode offers to add it to a file that lacks one.
- **Approach:** Edit `skills/patterns/SKILL.md` (1.4.6 → 1.5.0) and `skills/patterns/template.html` (a `verification-rules` block, its nav link and scroll-spy entry). Reword the description within 500 characters. Update the README row for the skill.
- **Tests:** The lints pass; the template holds every marker the skill names; `skillspector` on `skills/patterns/`.

### Task 4: Plan, Evaluate and Setup read it
- **Posture:** specify-first
- **Effort:** moderate
- **Depends on:** Task 2
- **Description:** `/spades:plan` names the steps in Tests and Testing & Verification; `/spades:evaluate` builds its AI rows from them and says once when there is no filled section; `/spades:setup` reports a complete `PATTERNS.md` without one, in Step 15 and in the confirmation block.
- **Approach:** Edit `skills/plan/SKILL.md` (3.8.3 → 3.9.0), `skills/evaluate/SKILL.md` (3.13.0 → 3.14.0), `skills/setup/SKILL.md` (4.17.1 → 4.18.0) and `skills/setup/reference/confirmation.md`. Each points to the contract.
- **Tests:** The lints pass, the context-budget lint included; Task 1's case passes; `skillspector` on the three skill directories.

### Task 5: This repo's own Verification section
- **Posture:** straight-through — the content is the text the human confirmed at Approve.
- **Effort:** brief
- **Depends on:** Task 3
- **Description:** `plugins/spades/PATTERNS.md` gains `## Verification` with this repo's checks: Lint, Evals and Skill scan. `skillspector` joins its Approved Libraries table.
- **Approach:** Write the confirmed steps in the shape Task 2 defines.
- **Tests:** Each step's command is run and its pass seen before the commit.

### Task 6: Release
- **Posture:** straight-through — version fields and a changelog entry.
- **Effort:** brief
- **Depends on:** Tasks 1–5
- **Description:** Plugin 6.15.3 → 6.16.0 in its four places, and the CHANGELOG entry with the skills bumped.
- **Approach:** Per `plugins/spades/AGENTS.md § Versioning`. Re-read every edited file, and each file that restates the contract, for the faults the repo-root `AGENTS.md` lists.
- **Tests:** `./scripts/lint/run-all.sh` passes on Node 22; the eval suite on the branch.

## Delivery Sequence

1. Task 1 (its trial runs use the unchanged skills) and Task 2, in either order
2. Tasks 3 and 4 (both depend on Task 2)
3. Task 5 (depends on Task 3)
4. Task 6

## Testing & Verification

- `./scripts/lint/run-all.sh` in a Node 22 container: all checks pass.
- The eval suite before and after. Before is the run on the skill text
  now on `main`; after is the branch head, with Task 1's case.
- `skillspector` on `patterns`, `setup`, `plan` and `evaluate`, on
  `main` and on the branch, static and with the model pass.
- Each Scope criterion checked against the file that meets it.

Shipped means the PR is merged and `/spades:patterns`, `/spades:plan`,
`/spades:evaluate` and `/spades:setup` on `main` carry the behaviour
above.

## Audit Trail

<!-- Appended by /spades:approve, /spades:deliver, /spades:evaluate,
     /spades:ship, /spades:close. -->
- 2026-12-19: Loop — paused at stage 2: Task 5 edits this repo's `PATTERNS.md`, an architecture change; checks 2–6 are clean. The human approves the change and confirms the Verification section's steps.
- 2026-12-19: Approved by human — routing: ai. Notes: architecture change accepted: this repo's `PATTERNS.md` gains a Verification section with three steps (Lint: `./scripts/lint/run-all.sh`; Evals: `claude plugin eval plugins/spades --scaffold --no-publish --ablation none`; Skill scan: `skillspector scan --no-llm` on each edited skill directory), and `skillspector` joins its Approved Libraries table. Checks 2–6 clean, walked by AI (/spades:loop).
- 2026-12-19: Deliver phase started — routing: ai, branch: feat/project-verification-procedure.
- 2026-12-19: Deliver phase complete — routing: ai. Tasks completed: 6. Commits: 6ff4838, e525e85, 3f8f713, 4720ba2, 58879e4, d5ed033. Task 1: the read-only harness lets `/spades:evaluate` reach its verification plan, so the case checks Evaluate; it passed 1 of 5 runs on the skills at 085e607 and 5 of 5 on the branch.
- 2026-12-19: Plan ready for evaluation — routing: ai.
- 2026-12-19: Evaluation started — routing: ai.
- 2026-12-19: Verification plan agreed:
    - C1: AI (read the `PATTERNS.md` template in `skills/patterns/SKILL.md` and `docs/FRAMEWORK.md § Project Verification → Steps`) — PASS (the inline template carries `## Verification`; § Steps gives Build, Test, Run and Exercise with a command and the result a pass shows)
    - C2: AI (read `skills/patterns/SKILL.md § Drafting Verification`) — PASS (steps 1–5: commands from manifests, CI configuration and the README; a run only on the human's yes; `(unverified)` on a step the run did not see pass; the section written once confirmed)
    - C3: AI (read `skills/setup/SKILL.md` Step 15 and `reference/confirmation.md`) — PASS (a complete `PATTERNS.md` whose section is not filled prints the `○ … with no verification steps` line and the `○ Verification:` summary line)
    - C4: AI (read `skills/plan/SKILL.md` Step 4, `skills/evaluate/SKILL.md` Step 2 and § Readers; eval case `evaluate-rows-use-verification-steps`) — PASS (both point to § Readers; the case passed 1 of 5 runs on the skills at 085e607 and 5 of 5 at the branch's working tree, then 3 of 3 in the suite at d5ed033)
    - C5: AI (read `docs/FRAMEWORK.md § Project Verification → Readers`, last paragraph, and `skills/evaluate/SKILL.md` Step 2) — PASS (Evaluate builds its rows from the Plan and prints the notice once, above the verification plan)
    - C6: AI (read `skills/patterns/template.html` and `plugins/spades/PATTERNS.md`) — PASS (`verification-rules` block, nav link and scroll-spy id in the template; `## Verification` with Lint, Evals and Skill scan in this repo's `PATTERNS.md`)
    - C7: AI (`skillspector` static and LLM scans of patterns, plan, evaluate, setup: 085e607 against the branch) — PARTIAL (patterns 0/0, evaluate 0/0 and plan 0 static, 1 LLM LOW SQP-1 are unchanged; setup gains two static MEDIUM EA2 flags, `SKILL.md:438` and `reference/confirmation.md:40`, on the new lines that tell the reader to run `/spades:patterns`)
    - C8: AI (release gate: four version places, per-skill bumps, `agents_version`, CHANGELOG) — PASS (plugin 6.15.3 → 6.16.0 ×4; patterns 1.5.0, plan 3.9.0, evaluate 3.14.0, setup 4.18.0; `agents_version` 3.8.0 unchanged; CHANGELOG [6.16.0])
    - Q1: AI (`./scripts/lint/run-all.sh` in `node:22`) — PASS (All 7 lint checks passed at d5ed033; context budgets within budget; scm-snippets 52/0)
    - Q2: AI (`claude plugin eval plugins/spades --scaffold --no-publish --ablation none`) — PASS (six cases, 18/18 runs at d5ed033, $4.39; the five earlier cases passed 15/15 on the skill text at 085e607)
    - QR: AI (`review-diff`, subagent-dispatch, 085e607..d5ed033) — PARTIAL (1 important, 4 nit, 2 pre-existing, 0 unconfirmed; ids to F7)
        - F1 important `evals/_fixture/build.sh:59` the `evaluating` variant edits the Plan and Scope with `sed -i -e` and a `\n` in the replacement, both GNU extensions, so the scaffold fails on macOS and `ARCHITECTURE.md` says these scripts need `bash` and `git` alone — proof: none given (the reviewer ran from the installed 6.12.0 agent), read as a trace — confirmed at `evals/_fixture/build.sh:59-60`, `:67-68`, `ARCHITECTURE.md:169-171`
        - F2 nit `evals/README.md:37` the cost line gives five cases and "before it writes" no longer covers the evaluate case
        - F3 nit `skills/plan/SKILL.md:127` the new paragraph splits the section list
        - F4 nit `PATTERNS.md:182` the Lint step runs from `plugins/spades/` and the step shape has no place for a directory
        - F5 nit `docs/FRAMEWORK.md:1457` the notice says "no Verification section" where the file may be missing or the section empty
        - F6 pre-existing `.claude-plugin/marketplace.json:15` both manifest descriptions give 23 skills and 5 agents — proof: none given, read as a trace
        - F7 pre-existing `skills/setup/SKILL.md:430` Step 15 counts a document as unfilled by `<!-- Describe … -->` and `<!-- List … -->` comments that no scaffold carries twice — proof: none given, read as a trace
    - QS: AI (`review-diff` security mode, subagent-dispatch, 085e607..d5ed033) — PARTIAL (1 important, 2 nit, 0 pre-existing, 0 unconfirmed; ids to F3)
        - F1 important `docs/FRAMEWORK.md:1427` `/spades:patterns` keeps commands that deploy, publish, migrate or delete off its drafting run, and that judgement is lost when the step is written: readers use the step "as any other", so Evaluate under the loop runs it unasked — proof: none given, read as a trace — confirmed at `docs/FRAMEWORK.md:1427-1429`, `:1437-1446`, `skills/patterns/SKILL.md:156-161`
        - F2 nit `docs/FRAMEWORK.md:1424` no rule keeps a credential's value out of a step
        - F3 nit `skills/patterns/SKILL.md:156` the offered run names a script alias, not what it runs
- 2026-12-19: Verification plan APPROVED by AI (/spades:loop).
- 2026-12-19: Evaluation — verdict: PARTIAL. Evaluated revision: d5ed0337d538844196325ae056f186c665dd2c95. Notes: criteria rows, lints and the eval suite pass; the general review found the fixture script non-portable (QR F1), the security review found that a step unsafe for an agent to run carries no mark (QS F1), and the skill scan flags setup's two new report lines (C7). Confirmed by AI (/spades:loop).
- 2026-12-19: Loop — rework 1/2 after PARTIAL: the fixture script must need bash and git alone, a step only the human runs must carry a mark every reader honours, and setup's report lines must clear the skill scan.
- 2026-12-19: Leads checked — source: evaluate; result: none. QR F6 and F7, the two pre-existing findings, are fixed on the branch in 77c63cb.
- 2026-12-19: Diff review findings answered — QR F1 fixed: 77c63cb; QS F1 fixed: 77c63cb.
- 2026-12-19: Deliver phase complete — routing: ai. Rework 1: 1 commit (77c63cb); the six nits and the two pre-existing findings are taken in the same commit. Deviation from the Technical Approach: § Project Verification gains `(human)`, the mark on a step that changes something outside the machine, and Evaluate gives that step's row to the human.
- 2026-12-19: Plan ready for evaluation — routing: ai.
- 2026-12-19: Evaluation started — routing: ai.
- 2026-12-19: Verification plan agreed:
    - C1: AI (read the `PATTERNS.md` template in `skills/patterns/SKILL.md` and `docs/FRAMEWORK.md § Project Verification → Steps`) — PASS (unchanged by the rework: the template carries `## Verification`; § Steps gives the four usual steps, a command and the result a pass shows)
    - C2: AI (read `skills/patterns/SKILL.md § Drafting Verification`) — PARTIAL (the rework's step 2 offers every command that changes nothing outside the machine, wider than the Plan's "works on the checkout alone"; QS F4)
    - C3: AI (read `skills/setup/SKILL.md` Step 15 and `reference/confirmation.md`) — PASS (both report lines present)
    - C4: AI (read `skills/plan/SKILL.md` Step 4, `skills/evaluate/SKILL.md` Step 2 and § Readers; eval case `evaluate-rows-use-verification-steps`) — PASS (5 of 5 runs at 77c63cb, and 3 of 3 in the suite)
    - C5: AI (read `docs/FRAMEWORK.md § Project Verification → Readers`, last paragraph) — PASS (the notice now reads "records no verification steps" and covers a missing file and an empty section)
    - C6: AI (read `skills/patterns/template.html` and `plugins/spades/PATTERNS.md`) — PASS (unchanged by the rework)
    - C7: AI (`skillspector` static and LLM scans of patterns, plan, evaluate, setup: 085e607 against 77c63cb) — PARTIAL (patterns, evaluate and plan unchanged; setup keeps the two static EA2 flags at `SKILL.md:437` and `reference/confirmation.md:40`, which the LLM pass disagrees with at 0.95)
    - C8: AI (release gate) — PASS (plugin 6.16.0 ×4; patterns 1.5.0, plan 3.9.0, evaluate 3.14.0, setup 4.18.0; `agents_version` 3.8.0; CHANGELOG [6.16.0])
    - Q1: AI (`./scripts/lint/run-all.sh` in `node:22`) — PASS (All 7 lint checks passed on the 77c63cb tree; scm-snippets 52/0)
    - Q2: AI (`claude plugin eval plugins/spades --scaffold --no-publish --ablation none`) — PASS (six cases, 18/18 runs at 77c63cb, $4.26)
    - QR: AI (`review-diff`, subagent-dispatch, d5ed033..77c63cb) — PARTIAL (2 important, 2 nit, 0 pre-existing, 0 unconfirmed; ids to F11)
        - F1 fixed: 77c63cb — fix verified
        - F8 important `skills/evaluate/SKILL.md:109` the contract makes a `(human)` step's row a Human row, and Evaluate's AI routing has no rule that turns hybrid for it and no hand-off line to pause on — proof: none given, read as a trace — confirmed at `skills/evaluate/SKILL.md:128-132`, `:142`, `:259-264`; same defect as QS F1
        - F9 important `docs/FRAMEWORK.md:1447` "Every skill applies it to a step it is about to run" names `/spades:deliver`, which runs task Tests and never reads § Project Verification — proof: none given, read as a trace — confirmed at `docs/FRAMEWORK.md:1445-1447`, `skills/deliver/SKILL.md:16-18`
        - F10 nit `docs/FRAMEWORK.md:687` § The human gate and § Who runs a step read against each other on data deletion
        - F11 nit `skills/patterns/SKILL.md:166` step 4's wording appends a second mark to a `(human)` step
    - QS: AI (`review-diff` security mode, subagent-dispatch, d5ed033..77c63cb) — PARTIAL (2 important, 1 nit, 0 pre-existing, 0 unconfirmed; ids to F5)
        - F1 fixed: 77c63cb — kept by the review: § The human gate and the loop's § Routing still give such a row to the AI, and Evaluate's AI routing cannot hold the Human row — confirmed at `docs/FRAMEWORK.md:687-689`, `skills/loop/SKILL.md:63-69`, `skills/evaluate/SKILL.md:142`
        - F4 important `skills/patterns/SKILL.md:158` the rework dropped the line that kept commands needing a credential or an outside service, or that migrate or delete, off the drafting run, against the Plan's Technical Approach and Risks — proof: none given, read as a trace — confirmed at `skills/patterns/SKILL.md:156-162` and this Plan's § Who does what and § Risks & Assumptions
        - F5 nit `docs/FRAMEWORK.md:1447` the same sentence as QR F9
- 2026-12-19: Verification plan APPROVED by AI (/spades:loop).
- 2026-12-19: Evaluation — verdict: PARTIAL. Evaluated revision: 77c63cbfc47e6d40b90c8f22e5f689290791f497. Notes: the fixture fix is verified and the eval suite passes; both re-reviews found the new `(human)` mark incomplete (QR F8, F9; QS F1 kept) and the security re-review found the drafting run widened past the Plan (QS F4). Confirmed by AI (/spades:loop).
- 2026-12-19: Loop — rework 2/2 after PARTIAL: the `(human)` mark must be the human's own choice that § The human gate names, Evaluate must turn hybrid for its row, no task's Tests may carry such a step, and the drafting run keeps the Plan's boundary.
- 2026-12-19: Leads checked — source: evaluate; result: none.
- 2026-12-19: Diff review findings answered — QR F8 fixed: cd9cf13; QR F9 fixed: cd9cf13; QS F1 fixed: cd9cf13; QS F4 fixed: cd9cf13.
- 2026-12-19: Deliver phase complete — routing: ai. Rework 2: 1 commit (cd9cf13); the three nits are taken in the same commit. Deviation from the Technical Approach: § The human gate names the rows a project document keeps for the human, a path under `REVIEW.md § Human Sign-off` and a `(human)` step; the human sets that mark at confirmation and `/spades:patterns` only proposes it.
- 2026-12-19: Plan ready for evaluation — routing: ai.
- 2026-12-19: Evaluation started — routing: ai.
- 2026-12-19: Verification plan agreed:
    - C1: AI (read the `PATTERNS.md` template in `skills/patterns/SKILL.md` and `docs/FRAMEWORK.md § Project Verification → Steps`) — PASS (the inline template carries `## Verification`; § Steps gives Build, Test, Run and Exercise with a command, the result a pass shows and the two marks)
    - C2: AI (read `skills/patterns/SKILL.md § Drafting Verification`) — PASS (commands from manifests, CI configuration and the README; the offered run lists only commands that work on the checkout alone and runs on the human's yes; a step the run did not see pass takes the `unverified` mark; the section is written once the human confirms it, with each proposed `(human)` step named)
    - C3: AI (read `skills/setup/SKILL.md` Step 15 and `reference/confirmation.md`) — PASS (a complete `PATTERNS.md` with nothing listed under Verification prints its `○` line in Step 15 and in the summary, for a missing section and an empty one)
    - C4: AI (read `skills/plan/SKILL.md` Step 4, `skills/evaluate/SKILL.md` Step 2 and § Readers; eval case `evaluate-rows-use-verification-steps`) — PASS (both skills point to § Readers; the case passed 1 of 5 runs on the skills at 085e607, 5 of 5 at cd9cf13 and 3 of 3 in the suite at 4e002b9)
    - C5: AI (read `docs/FRAMEWORK.md § Project Verification → Readers`, last paragraph, and `skills/evaluate/SKILL.md` Step 2) — PASS (Evaluate builds its rows from the Plan and prints the notice once, above the verification plan)
    - C6: AI (read `skills/patterns/template.html` and `plugins/spades/PATTERNS.md`) — PASS (`verification-rules` block, nav link and scroll-spy id; `## Verification` with Lint, Evals and Skill scan)
    - C7: AI (`skillspector` static and LLM scans of patterns, plan, evaluate, setup: 085e607 against the branch) — PASS (identical: patterns 0 and evaluate 0, static and LLM; plan 0 static and 2 LLM with the same LOW SQP-1; setup 8 static and LLM with the same AS3 at `reference/agents-md-block.md:64`. LLM passes for patterns, plan and evaluate ran at cd9cf13, whose text for those skills is the final text; setup's ran at 4e002b9)
    - C8: AI (release gate: four version places, per-skill bumps, `agents_version`, CHANGELOG) — PASS (plugin 6.15.3 → 6.16.0 ×4; patterns 1.5.0, plan 3.9.0, evaluate 3.14.0, setup 4.18.0; `agents_version` 3.8.0 unchanged; CHANGELOG [6.16.0])
    - Q1: AI (`./scripts/lint/run-all.sh` in `node:22`) — PASS (All 7 lint checks passed on the 4e002b9 tree; context budgets within budget; scm-snippets 52/0)
    - Q2: AI (`claude plugin eval plugins/spades --scaffold --no-publish --ablation none`) — PASS (six cases, 18/18 runs at 4e002b9, $4.74; 18/18 at cd9cf13, 77c63cb and d5ed033 too)
    - QR: AI (`review-diff`, subagent-dispatch, 77c63cb..4e002b9 in two reviews: 77c63cb..cd9cf13, then cd9cf13..4e002b9) — PASS (0 important, 2 nit, 0 pre-existing, 0 unconfirmed; ids to F13)
        - F1 fixed: 77c63cb — fix verified
        - F8 fixed: cd9cf13 — fix verified
        - F9 fixed: cd9cf13 — fix verified
        - F12 nit `docs/FRAMEWORK.md:680` § The human gate's rule restated in a narrower form in three places — taken in 4e002b9 for `docs/FRAMEWORK.md`; the loop's § Routing and its 5A reason line keep "no agent could run it"
        - F13 nit `skills/setup/SKILL.md:437` the report lines said "empty" where the section may be missing — taken in 4e002b9
    - QS: AI (`review-diff` security mode, subagent-dispatch, 77c63cb..4e002b9 in two reviews: 77c63cb..cd9cf13, then cd9cf13..4e002b9) — PASS (0 important, 2 nit, 0 pre-existing, 0 unconfirmed; ids to F7)
        - F1 fixed: cd9cf13 — fix verified
        - F4 fixed: cd9cf13 — fix verified
        - F6 nit `skills/loop/SKILL.md:63` the same passages as QR F12 — taken in 4e002b9 for `docs/FRAMEWORK.md`
        - F7 nit `docs/FRAMEWORK.md:1464` "ends `(human)`" could be read as a suffix that `(human, unverified)` fails — taken in 4e002b9
- 2026-12-19: Verification plan APPROVED by AI (/spades:loop).
- 2026-12-19: Evaluation — verdict: PASS. Evaluated revision: 4e002b9794fef206828335713a9bb8240a197695. Notes: all eight criteria, the lints, the eval suite and both diff reviews pass at the third evaluation, with two recorded deviations: the `(human)` mark, and § The human gate naming the rows a project document keeps for the human. Confirmed by AI (/spades:loop).
- 2026-12-19: Leads checked — source: evaluate; result: none.
- 2026-12-19: Loop — evaluate sign-off: AI (all 12 rows AI-verified).
- 2026-12-19: Ship phase started — deliverable_type: code.
- 2026-12-19: PR opened: https://github.com/ChrisFmlyc/spades/pull/156.
- 2026-12-19: Loop — bot review clean on https://github.com/ChrisFmlyc/spades/pull/156 (1 rounds).
- 2026-12-19: Loop — post-evaluation re-check at aa96873: 1 commit(s) since 4e002b9; no code changes.
- 2026-12-19: Loop — ship PR squash-merged: 6199805c39d52892cc9324a91b93d45b14b6f0ab.
- 2026-12-19: Loop — deploy: not configured.
- 2026-12-19: Loop — learning captured: plugins/spades/.spades/learnings/2026-12-19-a-human-mark-is-planned-through-the-gate-and-every-routing.md.
- 2026-12-19: Leads checked — source: learn; result: none.
- 2026-12-19: Shipped (github). PR: https://github.com/ChrisFmlyc/spades/pull/156. Merge: 6199805c39d52892cc9324a91b93d45b14b6f0ab. Merged by: ChrisFmlyc.
- 2026-12-19: Loop — FINISHED.
