---
id: Q-setup-names-the-lead-in-by-its-sentence-H8cL
id_suffix: H8cL
project: spades-framework
title: "Setup names the Agents and models lead-in by the words it opens with"
type: tweak
status: shipped
pr_url: https://github.com/ChrisFmlyc/spades/pull/191
branch: fix/setup-lead-in-named-by-its-sentence
bookkeeping_branches: [chore/ship-setup-names-the-lead-in-by-its-sentence]
delivery: ai
created: 2027-01-01
updated: 2027-01-01
---

# Setup names the Agents and models lead-in by the words it opens with

## What
`skills/setup/reference/agent-instructions.md` § 1 tells the lead-in of the `## Agents and models` section apart from the human's instructions by the words it opens with, "The human recorded these instructions at".

## Why
Promoted from L-agents-lead-in-reword-reads-as-section-edit-amXF (issue #185). Q-setup-agent-instructions-keep-the-description-F3ui made § 1 know the lead-in as "the paragraph that opens with § 5's first sentence"; a check run after its merge showed that phrase can be read as the first sentence of § 5 itself, which no paragraph in `AGENTS.md` opens with, so the lead-in would count as an instruction and setup would ask which of the record and the section stands.

## Change
§ 1 quotes the opening words in place of the reference to § 5, and the paragraph is rewrapped. Setup 4.23.0 → 4.23.1, plugin 6.23.1 → 6.23.2.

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
- 2027-01-01: Quick-path opened. Type: tweak. Branch: fix/setup-lead-in-named-by-its-sentence. Delivery: ai. Diff review: 0 important, 0 nit, 0 pre-existing, 0 unconfirmed (ec833c8..the item's commit before this review record).
- 2027-01-01: Checks on the item's commit: lints pass (`lint-plugin-version` all five at 6.23.2, scm-snippets 52/0, `lint-pane` holds); skillspector on `skills/setup/` static 8/100 with 1 finding (`main` the same), full 15/100 with 3 findings, all in `reference/agents-md-block.md` and `reference/backend-migration.md`, which this item leaves as they are. No eval case runs setup's Step 7. A fresh-context agent ran § 1 twice: a section written with the 6.22 lead-in agreed with its record, and the same section with one paragraph added by hand read as differing, with that paragraph listed as an instruction.
- 2027-01-01: Promotes L-agents-lead-in-reword-reads-as-section-edit-amXF (issue #185).
- 2027-01-01: PR opened: https://github.com/ChrisFmlyc/spades/pull/191.
- 2027-01-01: Shipped (github). PR: https://github.com/ChrisFmlyc/spades/pull/191. Merge: 8cd1e73116ac83d966a1107ea3efb077bd5b317b. Merged by: ChrisFmlyc.
