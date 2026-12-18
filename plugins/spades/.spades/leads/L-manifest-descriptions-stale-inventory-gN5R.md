---
id: L-manifest-descriptions-stale-inventory-gN5R
title: Plugin and marketplace manifest descriptions state 23 skills, five agents and "no bash" against a tree with 24, six and shell scripts
project: spades-framework
type: documentation
area: plugins/spades/.claude-plugin/plugin.json:4; .claude-plugin/marketplace.json:15
effort: trivial
confidence: high
status: open
created: 2026-12-18
discovered_while: P-behavioural-eval-suite-bWOU
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/136
linear_issue_id:
---

## What
plugins/spades/.claude-plugin/plugin.json:4 describes the plugin as "23 plugin-namespaced skills, four reviewer-persona subagents, one researcher subagent. Pure Markdown — no bash, no external setup." .claude-plugin/marketplace.json:15 says "23 skills and 5 agents (4 reviewer personas + 1 researcher). Pure Markdown, no bash, no external setup." The tree holds 24 `plugins/spades/skills/*/SKILL.md` and six `plugins/spades/agents/*.md`, the sixth being `review-diff`; README.md:14,133-134 already counts 24 skills and 6 agents. The plugin tree also ships shell scripts under `plugins/spades/scripts/` (lints, SCM snippet tests) and `plugins/spades/evals/` (case scaffolds and fixture). Related: L-maintainer-docs-drift-from-framework-GuUE records a stale skill count in ARCHITECTURE.md.

## Why it matters
These descriptions are what a marketplace listing and the plugin manager show before install, so a reader sees an inventory that omits a skill and the diff reviewer, and a "no bash" claim the tree contradicts. Nothing checks them: the release gate in plugins/spades/AGENTS.md covers versions and the CHANGELOG entry, so the text drifts with each added skill or agent.

## Suggested action
Update both descriptions to 24 skills and 6 agents (4 reviewer personas, 1 diff reviewer, 1 researcher), and state the no-bash claim for the runtime path only, as ANTI-PATTERNS.md does. Consider wording that needs no count, or a release-gate check of the counts against the tree.

## Sightings
- 2026-12-18 — while P-behavioural-eval-suite-bWOU; context: evaluate:P-behavioural-eval-suite-bWOU:4e7f0ae:QR:stale-manifest-descriptions; evidence: `pre-existing` finding of the fresh-context `review-diff` pass over 10365ec..4e7f0ae during Evaluate (verdict PARTIAL), re-checked by reading plugins/spades/.claude-plugin/plugin.json:4 and .claude-plugin/marketplace.json:15, counting plugins/spades/skills/*/SKILL.md (24) and plugins/spades/agents/*.md (6), listing `*.sh` under plugins/spades/scripts/ and plugins/spades/evals/, and reading README.md:14,133-134; the description text lies outside the Plan's boundaries, and 10365ec..4e7f0ae changes only the version values in both files; branch: chore/behavioural-evals-for-skills; revision: 4e7f0ae4ea5c12066ee8a737000146b7d81fb599.

## History
- 2026-12-18 — GitHub mirror created: issue #136 (https://github.com/ChrisFmlyc/spades/issues/136), labels spades:lead + documentation (both already in the repo); result verified by read-back of title, OPEN state, labels and body (Lead ID and context key evaluate:P-behavioural-eval-suite-bWOU:4e7f0ae:QR:stale-manifest-descriptions present, body identical to the one sent); find_issue before the create returned no issue and after it returns #136 alone, and keyword searches ("manifest", "23 skills") found no earlier issue; worker-leads completion check for Evaluate, mirror created by worker-github-lead, dispatch mode subagent-dispatch.
