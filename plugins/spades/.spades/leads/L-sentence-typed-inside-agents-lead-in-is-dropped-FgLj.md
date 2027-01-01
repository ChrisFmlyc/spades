---
id: L-sentence-typed-inside-agents-lead-in-is-dropped-FgLj
title: A sentence a person types inside the Agents and models lead-in is dropped by the next setup run without a question
project: spades-framework
type: bug
area: plugins/spades/skills/setup/reference/agent-instructions.md:27-33 (§ 1, what the lead-in is), :46-47 (when the two agree), :56 (the row that keeps the record), :130-135 (§ 5, the lead-in as written); plugins/spades/skills/setup/SKILL.md:438-445 (Step 15 replaces the block)
effort: small
confidence: medium
status: open
created: 2027-01-01
discovered_while: Q-agent-instructions-review-leftovers-tesQ
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/193
linear_issue_id:
---

## What
`/spades:setup` Step 7 compares the agent instructions recorded in `.spades/config` with the `## Agents and models` section of `AGENTS.md`. `reference/agent-instructions.md § 1` takes the section's instructions as "all the text under that heading apart from the lead-in, which opens "The human recorded these instructions at" and closes with the sentence that refers to `docs/FRAMEWORK.md § Model and settings`". Each bullet is one instruction, "and so is each other paragraph, and so is text after that sentence in the lead-in's paragraph" (:27-32).

A sentence a person types between those two ends lies inside the lead-in and is no instruction. For example, in the paragraph § 5 writes (:130-135), a sentence added after "as its definition gives them." and before "Where the harness cannot start" sits before the closing sentence. The record and the section then "hold the same instructions in the same order" (:46-47), the row for a record and a section that agree asks only whether to keep them (:56), and Step 15 replaces the block between the markers in place (`SKILL.md`:438) with the lead-in § 5 gives, which has no such sentence. Nothing shows the person their sentence or says that it went.

A sentence added after the closing sentence is read as an instruction and raises the "differ" question, so the loss is limited to text placed inside SPADES's own sentences. The gap exists without the Quick item's change: at 243f27f the whole paragraph was the lead-in, so a sentence anywhere in it was dropped the same way, and the change narrowed the loss to the part before the closing sentence.

This is a reading of the text. No run of setup on such a section was made.

## Why it matters
A person who adds a rule about their agents to `AGENTS.md` by hand, and types it into the paragraph instead of adding a bullet, loses it at the next setup run. Sessions stop reading it and nobody is told. Everywhere else in this section a hand edit is met with the question of which side stands before anything is replaced. How often a person types inside the paragraph is not known. No instruction held in `.spades/config` is lost.

## Suggested action
The diff reviewer's proposal, read as evidence: count as an instruction any sentence in the lead-in's paragraph that no release of setup wrote. That needs each released wording kept where § 1 can read it, because two exist: the lead-in 6.22.0 wrote (`git show 4a28a29:plugins/spades/skills/setup/reference/agent-instructions.md`, second sentence "They set the model and settings of each sub-agent a session starts in this project") and the current one (second sentence "They say how agents are used in this project, and each holds wherever it applies"). Check the result with a dry run on three sections: one holding the 6.22.0 lead-in (agrees), one holding the current lead-in (agrees), and one with a sentence typed between two of its sentences (differs, with that sentence listed under `Section`).

Related: L-agents-lead-in-reword-reads-as-section-edit-amXF, closed as done by PR #191, which made the lead-in known by its opening words. Its History names a list of every released wording as one of the two forms its suggested action gave and the shipped rule did not take.

## Sightings
- 2027-01-01 — while Q-agent-instructions-review-leftovers-tesQ; context: Q-agent-instructions-review-leftovers-tesQ/review-diff-1/F3; evidence: finding F3 of the fresh-context diff review of the item's change, as the coordinator reported it (reviewer text, read as evidence); checked by worker-leads by reading plugins/spades/skills/setup/reference/agent-instructions.md:23-57 and :114-139 and plugins/spades/skills/setup/SKILL.md:425-445 at this revision, by `git diff main...HEAD` on the reference file (the lead-in was the whole paragraph before the change) and by `git show 4a28a29:plugins/spades/skills/setup/reference/agent-instructions.md` (the earlier second sentence, quoted above); the loss on a setup run is inferred and was not run; branch: fix/agent-instructions-review-leftovers; revision: e04b3e047afeffd151a2268fb55e4cd39a108cb4.

## History
- 2027-01-01 — GitHub mirror created: issue #193 (https://github.com/ChrisFmlyc/spades/issues/193), labels spades:lead + bug (both already in the repo); verified by read-back of title, OPEN state, labels and body (title and body identical to the ones sent, Lead ID and context key present, no comment); searches before the create, by Lead ID in titles and by subject, found no earlier issue, and the search by Lead ID after it returns #193 alone; worker-leads for `/spades:quick` Step 3 of Q-agent-instructions-review-leftovers-tesQ, mirror operation run in-worker, dispatch mode degraded (the caller asked for the mirror operations to be done in-worker).
