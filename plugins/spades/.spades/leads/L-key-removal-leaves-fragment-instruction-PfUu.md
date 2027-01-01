---
id: L-key-removal-leaves-fragment-instruction-PfUu
title: Taking a key out of a recorded agent instruction can leave a fragment, and setup does not say to reword it
project: spades-framework
type: enhancement
area: plugins/spades/skills/setup/reference/agent-instructions.md:32-41 (§ 1, the rule for a key, token or password), :52-53 (Keep and The record return the record), :66-68, :74-76 (§ 3 — The draft)
effort: trivial
confidence: medium
status: open
created: 2027-01-01
discovered_while: P-multi-agent-instructions-in-setup-mpE2
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/186
linear_issue_id:
---

## What
`/spades:setup` Step 7 records the human's agent instructions. `reference/agent-instructions.md § 3` asks that each drafted instruction be "a full sentence, in the human's words, that gives the role, the model name and any settings" (:66-68). § 1 keeps a key, token or password out of everything the step shows, returns and records: "An instruction that holds one is taken without it and without the words that only introduce it, and is left out when nothing else remains" (:33-35).

What remains after that cut need not be a sentence. An instruction of the form "Use the token `<token>` for sub-agents on `<model>`" loses the token and the words that introduce it, and "for sub-agents on `<model>`" is left. Nothing in § 1 says to reword what remains.

The rule applies wherever the key is found (:35-36). For one found in the record, **Keep** and **The record** return the record as taken (:52-53), so the fragment goes to `.spades/config` and `AGENTS.md` as an instruction. For one in the description or in a change the human asks for, § 3 leaves it out "as § 1 sets out" (:74-76) beside its own rule for a full sentence, and does not say that the remainder is made into one.

No run is known to have recorded a fragment. This follows from the two rules as written.

## Why it matters
A fragment recorded as an instruction loads into every session through `AGENTS.md`, and a session may read it otherwise than the human meant, or lose which role a model was named for. The key stays out in every case, so this concerns the wording left behind and not the secret. How often a human's instruction is built around a key is not known; it is expected to be rare.

## Suggested action
Say in § 1 what becomes of the remainder: it is made a full sentence that keeps the role, the model and the settings, and the human sees it above the question before it is recorded. § 3's full-sentence rule then covers a remainder wherever the key was found.

## Sightings
- 2027-01-01 — while P-multi-agent-instructions-in-setup-mpE2; context: bot-review-2027-01-01/key-rule-can-leave-fragment; evidence: noticed by the `/codereview:fix` subagent that made commit b868ff1 during the bot review of the Scope's pull request (#184), as the coordinator reported it for the Stage 8 re-check; checked by worker-leads by reading plugins/spades/skills/setup/reference/agent-instructions.md:23-53 and :62-80 at this revision; the example is this worker's and no run produced it; branch: feat/setup-records-multi-agent-instructions; revision: 3670f6375d58d061cb2a42601a5d21d98caf0edd.

## History
- 2027-01-01 — GitHub mirror created: issue #186 (https://github.com/ChrisFmlyc/spades/issues/186), labels spades:lead + enhancement (both already in the repo); verified by read-back of title, OPEN state, labels and body (body identical to the one sent, Lead ID and context key present, no comment); searches before the create, by Lead ID and by subject, found no earlier issue, and the search by Lead ID after it returns #186 alone; worker-leads for the Stage 8 re-check of P-multi-agent-instructions-in-setup-mpE2 in `/spades:loop`, mirror operations run in-worker, dispatch mode degraded (the caller asked for the mirror operations to be done in-worker).
