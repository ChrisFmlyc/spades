---
id: L-readme-says-codex-has-no-sub-agents-ZsFd
title: The repository README says that Codex has no agent tool, so fan-out falls back, which Codex's documentation of subagents contradicts
project: spades-framework
type: documentation
area: README.md:57-62, :108-110; plugins/spades/docs/FRAMEWORK.md:2624-2635 (§ Sub-agent Dispatch → Dispatch modes), :2540-2545 (§ Sub-agent Dispatch → Spawning)
effort: small
confidence: medium
status: open
created: 2026-12-31
discovered_while: P-multi-agent-instructions-in-setup-mpE2
sightings: 2
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/182
linear_issue_id:
---

## What
The repository `README.md` says of Codex that "it has no `Agent` tool, so sub-agent fan-out drops to `sequential-inproc` or `degraded` mode" (:59-61). Its section on harness compatibility says "Sub-agent fan-out names Claude Code's `Agent` tool" (:108-110).

Codex's documentation of subagents (https://developers.openai.com/codex/subagents, which redirected to https://learn.chatgpt.com/docs/agent-configuration/subagents when read on 2026-12-31) describes subagents that run in parallel and are enabled by default in current releases. Codex starts them on a direct request or on a project or skill instruction, and a custom agent file under `.codex/agents/` can set `model` and `model_reasoning_effort`.

`docs/FRAMEWORK.md § Dispatch modes` defines `subagent-dispatch` as "true parallel via multiple `Agent` tool calls in one assistant message" (:2628-2629). The framework names one harness's tool there, and the README draws its conclusion from that name.

The README is right that Codex has no tool called `Agent`. What the documentation contradicts is the conclusion that fan-out cannot run in parallel there. No SPADES skill was run in Codex for this record.

## Why it matters
A person choosing a harness reads that every SPADES fan-out runs one at a time in Codex, or with no isolation. If Codex's subagents serve, that is wrong, and a Codex session that takes the README's reading gives up isolation the framework asks for, such as the fresh-context diff review and the Leads worker.

## Suggested action
Run one fan-out skill, such as `/spades:review`, in a current Codex release and note which dispatch mode it reports. Then correct the two README passages, and have § Dispatch modes describe each mode by what the harness must offer in place of Claude Code's tool name.

## Sightings
- 2026-12-31 — while P-multi-agent-instructions-in-setup-mpE2; context: review-diff-2026-12-31/readme-codex-agent-tool; evidence: unconfirmed finding U1 of the fresh-context diff review of b4f8139..f53d646 (Plan audit trail, 2026-12-31, row QR), and Task 1's note on how Codex picks a sub-agent's model; checked by worker-leads by reading README.md:50-112 and plugins/spades/docs/FRAMEWORK.md:2596-2609 at this revision, by `git diff b4f8139 HEAD --stat -- README.md` (no change, so the text is on main), and by fetching the Codex page on 2026-12-31, read through a page summary and not run; branch: feat/setup-records-multi-agent-instructions; revision: f53d6465f330625c642faf7440732bdb05c449ed.
- 2027-01-01 — while P-multi-agent-instructions-in-setup-mpE2; context: bot-review-2027-01-01/framework-spawning-names-agent-tool; evidence: noticed by a `/codereview:fix` subagent during the bot review of the Scope's pull request (#184), as the coordinator reported it. `docs/FRAMEWORK.md § Spawning` tells skills to "Spawn all sub-agents in a single assistant message with multiple `Agent` tool calls" and to "Use `subagent_type: general-purpose` (or `claude` as catch-all)" (:2540-2545). § Model and settings, which this Plan adds just below it, has the session start a sub-agent "through what the harness offers" (:2596-2603). The two passages give the same act in different terms, and § Spawning is a second place in § Sub-agent Dispatch that names Claude Code's tool, so the rewording suggested for § Dispatch modes covers § Spawning too. Checked by worker-leads by reading plugins/spades/docs/FRAMEWORK.md:2538-2635 at this revision and by `git show b4f8139:plugins/spades/docs/FRAMEWORK.md` (§ Spawning reads the same at :2538-2543 on main, so its wording predates this Plan); no harness other than Claude Code was run for this sighting; branch: feat/setup-records-multi-agent-instructions; revision: 3670f6375d58d061cb2a42601a5d21d98caf0edd.

## History
- 2026-12-31 — GitHub mirror created: issue #182 (https://github.com/ChrisFmlyc/spades/issues/182), labels spades:lead + documentation (both already in the repo); verified by read-back of title, OPEN state, labels and body (body identical to the one sent, Lead ID and context key present); searches before the create, by Lead ID and by subject, found no earlier issue, and the search by Lead ID after it returns #182 alone; worker-leads in the Evaluate completion check of P-multi-agent-instructions-in-setup-mpE2, mirror operations run in-worker, dispatch mode degraded (the caller asked for no further delegation).
- 2027-01-01 — GitHub mirror reconciled and updated: issue #182 still carried the line numbers of the first record (Area `FRAMEWORK.md:2598-2609`, the § Dispatch modes quotation at `:2602-2603`), which commits 9050fbe and 3670f63 had moved in this file. Its body was edited to the file's `area:` and to `:2628-2629`, with nothing else changed, and sighting 2 (context bot-review-2027-01-01/framework-spawning-names-agent-tool) was added as one comment, https://github.com/ChrisFmlyc/spades/issues/182#issuecomment-8269102101; the issue had no comment before it. Verified by read-back: the body is identical to the one sent and its What, Why it matters and Suggested action equal this file's, the comment holds the Lead ID, the context key and the revision, the state is OPEN and the labels spades:lead + documentation are unchanged. This sighting also added § Spawning to `area:`. worker-leads for the Stage 8 re-check of P-multi-agent-instructions-in-setup-mpE2 in `/spades:loop`, mirror operations run in-worker, dispatch mode degraded (the caller asked for the mirror operations to be done in-worker).
