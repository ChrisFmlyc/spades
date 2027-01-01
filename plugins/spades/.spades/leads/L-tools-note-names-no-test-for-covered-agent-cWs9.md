---
id: L-tools-note-names-no-test-for-covered-agent-cWs9
title: Setup's note on tools gives no test for which bundled agent an instruction covers, and the section it writes puts a tool grant under a lead-in that says tools stay as defined
project: spades-framework
type: enhancement
area: plugins/spades/skills/setup/reference/agent-instructions.md:85-89 (§ 3, the note on tools), :72-76 (everything the description says is in the draft), :50-51 and :102 (where the note is shown), :130-132 (§ 5, the lead-in as written); plugins/spades/docs/FRAMEWORK.md:2596-2600 (§ Model and settings, a bundled agent's definition); plugins/spades/agents/ (the `name:`, `tools:` and `persona:` lines of the six agents)
effort: small
confidence: medium
status: open
created: 2027-01-01
discovered_while: Q-agent-instructions-review-leftovers-tesQ
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/195
linear_issue_id:
---

## What
`/spades:setup` Step 7 drafts the human's agent instructions. `reference/agent-instructions.md § 3` asks for a note that "names each instruction in the draft that gives a sub-agent a tool missing from the `tools:` line of a bundled agent it covers, a file under `agents/`", names that agent and says the agent keeps the tools its definition lists (:85-89). Two things are left open.

1. **No test for "covers".** An instruction is in the human's words and names a role: "the diff reviewer", "the reviewers", "every sub-agent". A bundled agent is known by its file name (`review-diff`), its `persona:` line (`diff-reviewer`) and its heading (`# Diff Reviewer`). § 3 does not say which of these an instruction is matched against, what an instruction about a group or about all sub-agents covers, or that the files under `agents/` are read to find each `tools:` line. In the practice run a fresh-context agent matched "the diff reviewer" to `agents/review-diff.md` by its `persona:` line and heading, neither of which the document tells it to consult.
2. **The written section holds the grant beside its denial.** Everything the description says is in the draft (:72-76), so the instruction is recorded, and § 5 writes it as a bullet directly under a lead-in that says "a sub-agent's brief and tools stay as its definition gives them" (:132). The note goes in the chat or the review pane during setup (:50-51, :102) and is not part of `AGENTS.md`. A session reading the section finds the general sentence and a bullet that grants a tool, with nothing there saying which holds. `docs/FRAMEWORK.md § Model and settings` settles it for the definition (:2596-2600), one reference away.

The text was read at this revision and is silent on both. The six bundled agents carry `tools: Read, Grep, Glob`, with `WebSearch, WebFetch` added for `researcher`.

## Why it matters
Whether the human is told that an instruction cannot widen a bundled agent's tools depends on how the agent running setup guesses the match. An instruction about "the reviewers" or "every sub-agent" can pass with no note, and two runs on the same description can differ. In the section, a session may follow the bullet: where it starts a bundled agent through a delegation tool, the child's limit is the wording of the task that the session writes (`docs/FRAMEWORK.md`:2611-2620), so a session that takes the bullet as standing could write a wider task. That last step is inferred and was not run.

## Suggested action
Say in § 3 how an instruction is matched: read the `name:`, `persona:` and `tools:` lines of each file under `agents/`, and give the rule for an instruction that names a group or all sub-agents. Decide what the section shows for an instruction that grants such a tool, so the lead-in and the bullet read as one: for example, the bullet carries the note's sentence. Check the result with a fresh-context dry run on a description that grants the diff reviewer a tool, one that grants it to "the reviewers", and one that grants it to every sub-agent.

## Sightings
- 2027-01-01 — while Q-agent-instructions-review-leftovers-tesQ; context: Q-agent-instructions-review-leftovers-tesQ/practice-1/tools-note; evidence: the practice run of the item, in which a fresh-context agent dry-ran the note on tools and matched "the diff reviewer" to `agents/review-diff.md` by its `persona:` line and heading, as the coordinator reported it (read as evidence); checked by worker-leads by reading plugins/spades/skills/setup/reference/agent-instructions.md:1-139 and plugins/spades/docs/FRAMEWORK.md:2596-2620 at this revision, the frontmatter of the six files under plugins/spades/agents/ (`name:`, `tools:`, `persona:`), and `git diff main...HEAD` on the reference file (the item changed where the note is shown, at :50-51, and not § 3's test); a session following the bullet is inferred and was not run; branch: fix/agent-instructions-review-leftovers; revision: e04b3e047afeffd151a2268fb55e4cd39a108cb4.

## History
- 2027-01-01 — GitHub mirror created: issue #195 (https://github.com/ChrisFmlyc/spades/issues/195), labels spades:lead + enhancement (both already in the repo); verified by read-back of title, OPEN state, labels and body (title and body identical to the ones sent, Lead ID and context key present, no comment); searches before the create, by Lead ID in titles and by subject, found no earlier issue, and the search by Lead ID after it returns #195 alone; worker-leads for `/spades:quick` Step 3 of Q-agent-instructions-review-leftovers-tesQ, mirror operation run in-worker, dispatch mode degraded (the caller asked for the mirror operations to be done in-worker).
