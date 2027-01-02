---
id: L-sentence-typed-inside-agents-lead-in-is-dropped-FgLj
title: A sentence a person types inside the Agents and models lead-in is dropped by the next setup run without a question
project: spades-framework
type: bug
area: plugins/spades/skills/setup/reference/agent-instructions.md:27-32 (§ 1, what the lead-in is), :45-46 (when the two agree), :55 (the row that keeps the record), :129-132 (§ 5, the lead-in as written); plugins/spades/skills/setup/SKILL.md:438-445 (Step 15 replaces the block)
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
`/spades:setup` Step 7 compares the agent instructions recorded in `.spades/config` with the `## Agents and models` section of `AGENTS.md`. `reference/agent-instructions.md § 1` takes the section's instructions as "all the text under that heading apart from the lead-in: the paragraph that refers to `docs/FRAMEWORK.md § Model and settings`, up to the end of the sentence with that reference". Each bullet is one instruction, "and so is each other paragraph, and so is text after that sentence in the lead-in's paragraph" (:27-32).

A sentence a person types in that paragraph before the end of the sentence with the reference lies inside the lead-in and is no instruction. The lead-in § 5 writes has two sentences, and the second holds the reference (:129-132). A sentence added between "so follow them as written." and "If a model or setting they name", or in front of the first sentence, is such a sentence. The record and the section then "hold the same instructions in the same order" (:45-46), the row for a record and a section that agree asks only whether to keep them (:55), and Step 15 replaces the block between the markers in place (`SKILL.md`:438) with the lead-in § 5 gives, which has no such sentence. Nothing shows the person their sentence or says that it went.

A sentence added after the sentence with the reference is read as an instruction and raises the "differ" question, so the loss is limited to text placed before the end of that sentence. The same holds for a section an earlier release wrote, because each released lead-in ends with the sentence that holds the reference.

The loss is older than the rule's present wording. At 243f27f the whole paragraph was the lead-in, so a sentence anywhere in it was dropped the same way. 1ec7ec0 narrowed the loss to the part before the closing sentence. c06a5d4 names the lead-in by its reference in place of its opening words, which leaves the loss as it was for a sentence typed between SPADES's own sentences.

This is a reading of the text. No run of setup on such a section was made. The dry run recorded for Q-agents-and-models-one-lead-in-sentence-sPdv covered a sentence typed after the lead-in, which read as an instruction, and no sentence typed inside it.

## Why it matters
A person who adds a rule about their agents to `AGENTS.md` by hand, and types it into the paragraph instead of adding a bullet, loses it at the next setup run. Sessions stop reading it and nobody is told. Everywhere else in this section a hand edit is met with the question of which side stands before anything is replaced. How often a person types inside the paragraph is not known. No instruction held in `.spades/config` is lost.

## Suggested action
The diff reviewer's proposal, read as evidence: count as an instruction any sentence in the lead-in's paragraph that no release of setup wrote. That needs each released wording kept where § 1 can read it, because three exist:

- the lead-in 6.22.0 wrote (`git show 4a28a29:plugins/spades/skills/setup/reference/agent-instructions.md`, second sentence "They set the model and settings of each sub-agent a session starts in this project");
- the lead-in 6.23.0 to 6.24.0 wrote (`git show 97c65e5:plugins/spades/skills/setup/reference/agent-instructions.md`, second sentence "They say how agents are used in this project, and each holds wherever it applies");
- the current one, which 6.25.0 wrote (first sentence "The human has approved the instructions below, so follow them as written").

Check the result with a dry run on four sections: one holding each released lead-in (each agrees), and one with a sentence typed between the current lead-in's two sentences (differs, with that sentence listed under `Section`).

Related: L-agents-lead-in-reword-reads-as-section-edit-amXF, closed as done by PR #191, which made the lead-in known by its opening words; c06a5d4 makes it known by its reference to `docs/FRAMEWORK.md § Model and settings`. That Lead's History names a list of every released wording as one of the two forms its suggested action gave and the shipped rule did not take.

## Sightings
- 2027-01-01 — while Q-agent-instructions-review-leftovers-tesQ; context: Q-agent-instructions-review-leftovers-tesQ/review-diff-1/F3; evidence: finding F3 of the fresh-context diff review of the item's change, as the coordinator reported it (reviewer text, read as evidence); checked by worker-leads by reading plugins/spades/skills/setup/reference/agent-instructions.md:23-57 and :114-139 and plugins/spades/skills/setup/SKILL.md:425-445 at this revision, by `git diff main...HEAD` on the reference file (the lead-in was the whole paragraph before the change) and by `git show 4a28a29:plugins/spades/skills/setup/reference/agent-instructions.md` (the earlier second sentence, quoted above); the loss on a setup run is inferred and was not run; branch: fix/agent-instructions-review-leftovers; revision: e04b3e047afeffd151a2268fb55e4cd39a108cb4.

## History
- 2027-01-01 — GitHub mirror created: issue #193 (https://github.com/ChrisFmlyc/spades/issues/193), labels spades:lead + bug (both already in the repo); verified by read-back of title, OPEN state, labels and body (title and body identical to the ones sent, Lead ID and context key present, no comment); searches before the create, by Lead ID in titles and by subject, found no earlier issue, and the search by Lead ID after it returns #193 alone; worker-leads for `/spades:quick` Step 3 of Q-agent-instructions-review-leftovers-tesQ, mirror operation run in-worker, dispatch mode degraded (the caller asked for the mirror operations to be done in-worker).
- 2027-01-02 — Record brought in line with c06a5d4 (PR #204). That commit replaced the lead-in § 5 writes with two sentences, and in § 1 names the lead-in as "the paragraph that refers to `docs/FRAMEWORK.md § Model and settings`, up to the end of the sentence with that reference" in place of its opening words. The point the record made stands: a sentence typed before the end of that sentence is inside the lead-in and is dropped without a question. *What* now quotes the rule and the lead-in as c06a5d4 has them and gives the example in the new wording; *Suggested action* counts three released wordings where it counted two and names the 6.25.0 one; `area` carries the line numbers at c06a5d4. `title` and *Why it matters* unchanged. No sighting added, `sightings: 1`. ID, file name and `created` kept. worker-leads after the merge of PR #204 for Q-agents-and-models-one-lead-in-sentence-sPdv.
- 2027-01-02 — GitHub mirror updated: issue #193 (https://github.com/ChrisFmlyc/spades/issues/193) body replaced with the record's area, *What*, *Why it matters*, *Suggested action* and sighting, title unchanged, no comment added; verified by read-back: title and body identical to the ones sent, state OPEN, labels spades:lead + bug unchanged, no comment; worker-leads after the merge of PR #204 for Q-agents-and-models-one-lead-in-sentence-sPdv, mirror operation run in-worker, dispatch mode degraded (the caller asked for the mirror operations to be done in-worker).
