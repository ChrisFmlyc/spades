---
id: L-no-eval-case-for-setup-svT3
title: No behavioural eval case exercises /spades:setup, so a change to the setup skill has no case to run before and after
project: spades-framework
type: testing
area: plugins/spades/evals/ (seven cases; README.md:41-51 § The cases, :53-69 § What the suite covers); AGENTS.md:64-71 (§ Behavioural evals); plugins/spades/skills/setup/SKILL.md:84-89 (Pre-Flight 2.5), :273-281 (Step 7)
effort: medium
confidence: high
status: open
created: 2027-01-01
discovered_while: P-multi-agent-instructions-in-setup-mpE2
sightings: 2
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/187
linear_issue_id:
---

## What
The maintainer rules say: "A PR that changes a skill or an agent runs the cases that exercise it before and after the change, and its description reports both results" (AGENTS.md:69-71). `plugins/spades/evals/` holds seven cases (evals/README.md § The cases). None invokes `/spades:setup`. The one that names it, `scope-without-setup-points-to-setup`, runs `/spades:scope` in a repository without `.spades/config` and checks that it points at setup.

P-multi-agent-instructions-in-setup-mpE2 changed the setup skill: a new Step 7 and `skills/setup/reference/agent-instructions.md`. The rule had no case to run for that change. The Plan ran the existing suite and covered Step 7 with scripted practice runs of setup in throwaway repositories, which its audit trail records. A search of the repository for those runs, outside `.spades/` and the changelog, found no file that repeats them.

The suite as built may not reach Step 7. `evals/README.md § What the suite covers` gives the test agent `Read`, `Glob`, `Grep`, `Skill` and the agent tool, and says each case "checks a decision a skill reaches without writing, committing or calling another plugin" (:56-58). Setup invokes `/repo:newbranch` at Pre-Flight 2.5, before Step 1 (skills/setup/SKILL.md:84-89), and Step 7 asks its questions through the harness's question tool. Whether a case can carry setup past those two points was not tried.

## Why it matters
The rule that guards a skill change has nothing to run for the skill every consumer repository starts with. A regression in what setup asks or records is caught only by practice runs that a person or an agent writes afresh for each change, and a PR description has no eval result to report for setup.

## Suggested action
Add one case for a decision Step 7 reaches from the files alone: in a fixture whose record and section differ, setup shows both and asks which stands, and writes nothing. First find out whether a case can pass Pre-Flight 2.5 and receive an answer to a question. If it cannot, say in `evals/README.md § What the suite covers` that setup's steps are outside the suite and name what covers them.

## Sightings
- 2027-01-01 — while P-multi-agent-instructions-in-setup-mpE2; context: bot-review-2027-01-01/no-eval-for-setup-step-7; evidence: the coordinator's note for the Stage 8 re-check that the Plan had no eval case for setup's Step 7 and covered it with scripted practice runs (Plan audit trail, 2026-12-31, practice passes 4 to 8); checked by worker-leads by listing plugins/spades/evals/ at this revision and at b4f8139 (the same seven case directories), by `grep -rn -i setup` over the cases' `prompt.md` files and evals/README.md (the scope case, README.md:47 and :68 only), by reading evals/README.md:41-110, AGENTS.md:64-71 and plugins/spades/skills/setup/SKILL.md:41-89, and by `git grep -i -E 'practice (pass|run)'` outside `.spades/` and the changelog together with `git ls-files` filtered for `practice` and `rehears` (no hit and no file, so no script for the practice runs is tracked); no eval case for setup was drafted or run; branch: feat/setup-records-multi-agent-instructions; revision: 3670f6375d58d061cb2a42601a5d21d98caf0edd.
- 2027-01-02 — while Q-agents-and-models-one-lead-in-sentence-sPdv; context: Q-agents-and-models-one-lead-in-sentence-sPdv/verification-1/no-eval-for-setup-step-7; evidence: the item's audit trail, 2027-01-02, on the checks of the item's commit: "No eval case runs setup's Step 7 or starts a sub-agent under recorded instructions"; the item changed `skills/setup/reference/agent-instructions.md` §§ 1 and 5 (setup 4.24.0 to 4.25.0) and covered the change with a fresh-context dry run of § 1 on three sections; checked by worker-leads by listing plugins/spades/evals/ at this revision (the same seven case directories), by `grep -n -i setup` over the cases' `prompt.md` files and evals/README.md (the scope case, README.md:47 and :68 only), and by `git diff 422ab6d c06a5d4 --stat` (the setup skill and its reference changed, and no file under `evals/`); no eval case for setup was drafted or run; branch: chore/ship-agents-and-models-one-lead-in-sentence; revision: c06a5d402102829124eb42c14f86022cf5942f2a.

## History
- 2027-01-01 — GitHub mirror created: issue #187 (https://github.com/ChrisFmlyc/spades/issues/187), labels spades:lead + testing (both already in the repo); verified by read-back of title, OPEN state, labels and body (body identical to the one sent, Lead ID and context key present, no comment); searches before the create, by Lead ID and by subject, found no earlier issue, and the search by Lead ID after it returns #187 alone; worker-leads for the Stage 8 re-check of P-multi-agent-instructions-in-setup-mpE2 in `/spades:loop`, mirror operations run in-worker, dispatch mode degraded (the caller asked for the mirror operations to be done in-worker).
- 2027-01-02 — Sighting 2 added, `sightings: 2`: the checks of Q-agents-and-models-one-lead-in-sentence-sPdv, which changed the setup skill's reference, record that no eval case runs setup's Step 7. *What*, *Why it matters* and *Suggested action* unchanged. GitHub mirror updated: issue #187 (https://github.com/ChrisFmlyc/spades/issues/187) body replaced with the record's text and both sightings, title unchanged, and one sighting comment added for context Q-agents-and-models-one-lead-in-sentence-sPdv/verification-1/no-eval-for-setup-step-7 (https://github.com/ChrisFmlyc/spades/issues/187#issuecomment-8305443944); the issue had no comment before the write; verified by read-back: title and body identical to the ones sent, state OPEN, labels spades:lead + testing unchanged, one comment, which names the Lead ID and the context key and is identical to the one sent; worker-leads after the merge of PR #204 for Q-agents-and-models-one-lead-in-sentence-sPdv, mirror operation run in-worker, dispatch mode degraded (the caller asked for the mirror operations to be done in-worker).
