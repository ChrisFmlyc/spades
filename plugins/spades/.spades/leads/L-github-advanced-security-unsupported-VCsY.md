---
id: L-github-advanced-security-unsupported-VCsY
title: GitHub Advanced Security has no rules as a security tool; /spades:loop and /spades:setup cover Wiz Code only
project: spades-framework
type: feature
area: plugins/spades/skills/loop/SKILL.md (§ Boundaries; Stage 8 § 3. Merge assertions, GitHub); plugins/spades/skills/loop/reference/bot-review.md (§ 1. Review bots); plugins/spades/skills/loop/reference/finish-checks.md (§ Failed pipeline); plugins/spades/skills/setup/SKILL.md (§ Security tool step); plugins/spades/docs/FRAMEWORK.md (§ Review tool and security tool)
effort: medium
confidence: high
status: open
created: 2026-12-04
discovered_while: pr-132-wiz-security-tool
sightings: 1
promoted_to:
closed_reason:
github_issue: https://github.com/ChrisFmlyc/spades/issues/133
linear_issue_id:
---

## What
SPADES's only security-tool rules are for Wiz Code: skills/loop/SKILL.md § Boundaries (`#wiz_ignore` and `wizexclude` are never sent; a false positive is committed to `.wiz`), skills/loop/reference/bot-review.md § 1 (the `.wiz` audit line) and skills/loop/reference/finish-checks.md § Failed pipeline (Wiz scanner commit statuses on GitLab). PR #132 adds `security_tool: wiz | other | none` and ends at Wiz Code, so GitHub Advanced Security (code scanning, secret scanning, dependency review) is recorded as `other`, a tool SPADES has no rules for. The human named it on 2026-12-04 as one of three pick-one security tools for `/spades:setup`, beside Wiz Code and Azure DevOps Advanced Security (L-azure-devops-advanced-security-unsupported-AU7M).

## Why it matters
A repository that uses GitHub Advanced Security gets no guidance from the loop. Its results are understood to reach a pull request as check runs and alerts rather than review threads, so Stage 7's thread sweep would not read them, and Stage 8 pauses only on a required failing check: a non-required one reads as `UNSTABLE` and merges (skills/loop/SKILL.md, Stage 8 § 3. Merge assertions). A false positive is dismissed as an alert state on GitHub, so the `.wiz` commit-and-audit path has no equivalent. The GitHub behaviour is stated from general knowledge; it was not checked against GitHub's documentation or a live repository.

## Suggested action
Research how GitHub Advanced Security reports on a pull request, then settle three open questions:
- how code scanning, secret scanning and dependency review results reach the PR, and which of them the loop reads;
- how Stage 8 reads a failing code-scanning check, required or not;
- how a false positive is recorded and audited, since dismissal is an alert state on GitHub and not a file in the repository.
Then add a `security_tool:` pick for it at setup and its rules to loop § Boundaries, bot-review.md and finish-checks.md, naming the `scm:` values that offer it.

## Sightings
- 2026-12-04 — while pr-132-wiz-security-tool (PR #132, https://github.com/ChrisFmlyc/spades/pull/132, teaching /spades:loop and /spades:setup about Wiz Code); context: pr-132-wiz-security-tool/menu-1; evidence: the human's setup menu, "wiz code vs azure devops advanced security vs github advanced secuirty (pick one) - security tool", optional, alongside a review tool (CodeRabbit or Greptile), and their choice "A Lead for each now" when asked when the other two tools should be supported; at the revision below, plugins/spades/skills/loop/SKILL.md:506-509,790-800, plugins/spades/skills/loop/reference/bot-review.md:44-55 and plugins/spades/skills/loop/reference/finish-checks.md:208-249, and a search of plugins/spades for "advanced security", "code scanning" and "codeql" that returns nothing; PR #132's uncommitted edits in the working tree (plugins/spades/docs/FRAMEWORK.md § Review tool and security tool; plugins/spades/skills/setup/SKILL.md § Step 5 — Security tool), which record `security_tool: wiz | other | none`; branch: feat/loop-wiz-false-positives-and-bot-status; revision: 94614360ce1c1a270145ae80e2326e38d031f7c5 plus uncommitted edits.

## History
- 2026-12-04 — GitHub mirror created: issue #133 (https://github.com/ChrisFmlyc/spades/issues/133), labels spades:lead + feature (both already in the repo); result verified by read-back of title, OPEN state, labels and body (Lead ID and context key pr-132-wiz-security-tool/menu-1 present, body identical to the one sent); find_issue and keyword searches ("advanced security", "azure", "code scanning", "codeql", "security tool") found no earlier issue; worker-leads, capture requested by the human during PR #132, mirror operations run in-worker.
